"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
const candidates = [
    path_1.default.resolve(process.cwd(), '.env'),
    path_1.default.resolve(process.cwd(), '../.env'),
    path_1.default.resolve(process.cwd(), '../../.env'),
];
const envFile = candidates.find((f) => fs_1.default.existsSync(f));
if (envFile)
    dotenv_1.default.config({ path: envFile });
