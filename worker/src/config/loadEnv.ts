import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const candidates = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../.env'),
  path.resolve(process.cwd(), '../../.env'),
];

const envFile = candidates.find((f) => fs.existsSync(f));
if (envFile) dotenv.config({ path: envFile });
