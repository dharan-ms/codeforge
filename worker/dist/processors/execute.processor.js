"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeProcessor = executeProcessor;
const database_1 = require("../config/database");
const docker_runner_1 = require("../sandbox/docker.runner");
async function executeProcessor(job) {
    const { runId, code, stdin, timeout, fileName, compileCommand, runCommand, dockerImage } = job.data;
    await database_1.prisma.run.update({ where: { id: runId }, data: { status: 'RUNNING' } });
    let result;
    try {
        result = await (0, docker_runner_1.runInDocker)({ runId, dockerImage, fileName, code, stdin: stdin || '', compileCommand, runCommand, timeoutMs: timeout || 10000 });
    }
    catch (err) {
        await database_1.prisma.run.update({ where: { id: runId }, data: { status: 'FAILED', stderr: err.message } });
        return { runId, status: 'FAILED', stderr: err.message };
    }
    await database_1.prisma.run.update({
        where: { id: runId },
        data: { status: result.status, stdout: result.stdout, stderr: result.stderr, compileOutput: result.compileOutput, exitCode: result.exitCode, runtimeMs: result.runtimeMs, memoryKb: result.memoryKb },
    });
    return { runId, ...result };
}
