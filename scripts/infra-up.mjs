import { spawnSync } from 'node:child_process';

const dockerCheck = spawnSync('docker', ['--version'], { stdio: 'ignore' });
if (dockerCheck.status !== 0) {
  console.error('Docker CLI is not installed or not in PATH.');
  console.error('Install Docker Desktop, then re-run: npm run infra:up');
  process.exit(1);
}

const compose = spawnSync('docker', ['compose', 'up', '-d', 'postgres', 'redis'], { stdio: 'inherit' });
process.exit(compose.status ?? 1);
