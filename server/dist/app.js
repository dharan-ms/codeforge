"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = require("express-rate-limit");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const language_routes_1 = __importDefault(require("./routes/language.routes"));
const execute_routes_1 = __importDefault(require("./routes/execute.routes"));
const snippet_routes_1 = __importDefault(require("./routes/snippet.routes"));
const share_routes_1 = __importDefault(require("./routes/share.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const app = (0, express_1.default)();
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
const localhostPattern = /^https?:\/\/localhost(?::\d+)?$/;
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    credentials: true,
    origin(origin, callback) {
        const isLocalDevOrigin = process.env.NODE_ENV !== 'production' && !!origin && localhostPattern.test(origin);
        if (!origin || allowedOrigins.includes(origin) || isLocalDevOrigin) {
            callback(null, true);
            return;
        }
        callback(new Error('CORS origin not allowed'));
    },
}));
app.use((0, compression_1.default)());
app.use(express_1.default.json({ limit: '2mb' }));
app.use((0, express_rate_limit_1.rateLimit)({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));
app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));
app.use('/auth', auth_routes_1.default);
app.use('/languages', language_routes_1.default);
app.use('/execute', execute_routes_1.default);
app.use('/snippets', snippet_routes_1.default);
app.use('/share', share_routes_1.default);
app.use('/admin', admin_routes_1.default);
app.use((req, res) => res.status(404).json({ message: `${req.method} ${req.path} not found` }));
app.use((err, _req, res, _next) => {
    console.error(err.stack || err.message);
    res.status(err.statusCode || 500).json({ message: err.message || 'Internal server error' });
});
exports.default = app;
