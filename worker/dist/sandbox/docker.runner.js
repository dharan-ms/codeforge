"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.runInDocker = runInDocker;
const child_process_1 = require("child_process");
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
const TEMP_BASE = process.env.TEMP_DIR || '/tmp/codeforge';
const MAX_OUT = parseInt(process.env.MAX_OUTPUT_BYTES || '102400');
async function runInDocker(opts) {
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
        const status = rr.timedOut ? 'TIMEOUT' : rr.exitCode !== 0 ? 'RUNTIME_ERROR' : 'COMPLETED';
        return { stdout: trunc(rr.stdout), stderr: trunc(rr.stderr), compileOutput: '', exitCode: rr.exitCode, runtimeMs, memoryKb: 0, status };
    }
    finally {
        await fs.rm(workDir, { recursive: true, force: true }).catch(() => { });
    }
}
async function dockerExec(opts) {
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
        const proc = (0, child_process_1.spawn)('docker', args, { stdio: ['pipe', 'pipe', 'pipe'] });
        let stdout = '', stderr = '', timedOut = false;
        if (opts.stdin)
            proc.stdin.write(opts.stdin);
        proc.stdin.end();
        proc.stdout.on('data', (d) => {
            stdout += d.toString();
            if (stdout.length > MAX_OUT) {
                stdout = stdout.slice(0, MAX_OUT) + '\n[truncated]';
                proc.kill('SIGKILL');
            }
        });
        proc.stderr.on('data', (d) => { stderr += d.toString(); });
        const timer = setTimeout(() => {
            timedOut = true;
            (0, child_process_1.spawn)('docker', ['kill', name]).on('error', () => { });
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
const trunc = (s) => s.length > MAX_OUT ? s.slice(0, MAX_OUT) + '\n...[truncated]' : s;
