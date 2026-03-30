import { Job } from 'bullmq';
import { prisma } from '../config/database';
import { runInDocker } from '../sandbox/docker.runner';

export interface ExecuteJobData {
  runId: string; language: string; code: string; stdin: string; timeout: number;
  fileName: string; compileCommand: string | null; runCommand: string; dockerImage: string;
}

export async function executeProcessor(job: Job<ExecuteJobData>) {
  const { runId, code, stdin, timeout, fileName, compileCommand, runCommand, dockerImage } = job.data;

  await prisma.run.update({ where: { id: runId }, data: { status: 'RUNNING' } });

  let result;
  try {
    result = await runInDocker({ runId, dockerImage, fileName, code, stdin: stdin || '', compileCommand, runCommand, timeoutMs: timeout || 10000 });
  } catch (err: any) {
    await prisma.run.update({ where: { id: runId }, data: { status: 'FAILED', stderr: err.message } });
    return { runId, status: 'FAILED', stderr: err.message };
  }

  await prisma.run.update({
    where: { id: runId },
    data: { status: result.status, stdout: result.stdout, stderr: result.stderr, compileOutput: result.compileOutput, exitCode: result.exitCode, runtimeMs: result.runtimeMs, memoryKb: result.memoryKb },
  });

  return { runId, ...result };
}
