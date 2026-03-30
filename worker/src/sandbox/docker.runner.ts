import { spawn } from 'child_process';
import * as fs from 'fs/promises';
import * as path from 'path';

const TEMP_BASE = process.env.TEMP_DIR || '/tmp/codeforge';
const MAX_OUT = parseInt(process.env.MAX_OUTPUT_BYTES || '102400');

export interface RunOptions {
  runId: string;
  dockerImage: string;
  fileName: string;
  code: string;
  stdin: string;
  compileCommand: string | null;
  runCommand: string;
  timeoutMs: number;
}

export interface RunResult {
  stdout: string;
  stderr: string;
  compileOutput: string;
  exitCode: number;
  runtimeMs: number;
  memoryKb: number;
  status: 'COMPLETED' | 'COMPILE_ERROR' | 'RUNTIME_ERROR' | 'TIMEOUT' | 'FAILED';
}

export async function runInDocker(opts: RunOptions): Promise<RunResult> {
  const workDir = path.join(TEMP_BASE, opts.runId);
  try {
    await fs.mkdir(workDir, { recursive: true });
    await fs.writeFile(path.join(workDir, opts.fileName), opts.code, 'utf8');

    // Compile step
    if (opts.compileCommand) {
      const cr = await dockerExec({ image: opts.dockerImage, workDir, command: opts.compileCommand, stdin: '', timeoutMs: opts.timeoutMs });
      if (cr.exitCode !== 0) {
        return { stdout: '', stderr: '', compileOutput: trunc(cr.stderr || cr.stdout), exitCode: cr.exitCode, runtimeMs: cr.runtimeMs, memoryKb: 0, status: 'COMPILE_ERROR' };
      }
    }

    // Run step
    const start = Date.now();
    const rr = await dockerExec({ image: opts.dockerImage, workDir, command: opts.runCommand, stdin: opts.stdin, timeoutMs: opts.timeoutMs });
    const runtimeMs = Date.now() - start;

    const status: RunResult['status'] = rr.timedOut ? 'TIMEOUT' : rr.exitCode !== 0 ? 'RUNTIME_ERROR' : 'COMPLETED';
    return { stdout: trunc(rr.stdout), stderr: trunc(rr.stderr), compileOutput: '', exitCode: rr.exitCode, runtimeMs, memoryKb: 0, status };
  } finally {
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}

interface ExecOpts { image: string; workDir: string; command: string; stdin: string; timeoutMs: number; }
interface ExecResult { stdout: string; stderr: string; exitCode: number; runtimeMs: number; timedOut: boolean; }

async function dockerExec(opts: ExecOpts): Promise<ExecResult> {
  return new Promise((resolve) => {
    const name = `cf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const start = Date.now();

    const args = [
      'run', '--rm', '--name', name,
      '--network', 'none',
      '--memory', '128m', '--memory-swap', '128m',
      '--cpus', '0.5',
      '--pids-limit', '50',
      '--ulimit', 'nofile=64:64',
      '--ulimit', 'nproc=30:30',
      '--read-only',
      '--tmpfs', '/tmp:rw,size=32m',
      '-v', `${opts.workDir}:/app:rw`,
      '-w', '/app',
      '-i',
      opts.image,
      'sh', '-c', opts.command,
    ];

    const proc = spawn('docker', args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '', stderr = '', timedOut = false;

    if (opts.stdin) proc.stdin.write(opts.stdin);
    proc.stdin.end();

    proc.stdout.on('data', (d: Buffer) => {
      stdout += d.toString();
      if (stdout.length > MAX_OUT) { stdout = stdout.slice(0, MAX_OUT) + '\n[truncated]'; proc.kill('SIGKILL'); }
    });
    proc.stderr.on('data', (d: Buffer) => { stderr += d.toString(); });

    const timer = setTimeout(() => {
      timedOut = true;
      spawn('docker', ['kill', name]).on('error', () => {});
      proc.kill('SIGKILL');
    }, opts.timeoutMs);

    proc.on('close', (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode: timedOut ? 124 : (code ?? 1), runtimeMs: Date.now() - start, timedOut });
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      resolve({ stdout: '', stderr: `Docker error: ${err.message}`, exitCode: 1, runtimeMs: Date.now() - start, timedOut: false });
    });
  });
}

const trunc = (s: string) => s.length > MAX_OUT ? s.slice(0, MAX_OUT) + '\n...[truncated]' : s;
