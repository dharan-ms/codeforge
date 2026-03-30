"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuth = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../config/database");
const runtime_1 = require("../config/runtime");
const authenticate = async (req, res, next) => {
    if (!(0, runtime_1.isDatabaseReady)()) {
        return res.status(503).json({ message: 'Database unavailable. Start Postgres and retry.' });
    }
    const token = req.headers.authorization?.slice(7);
    if (!token)
        return res.status(401).json({ message: 'No token provided' });
    try {
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const user = await database_1.prisma.user.findUnique({ where: { id: payload.userId }, select: { id: true, email: true } });
        if (!user)
            return res.status(401).json({ message: 'Invalid token' });
        req.user = user;
        next();
    }
    catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};
exports.authenticate = authenticate;
const optionalAuth = async (req, _res, next) => {
    if (!(0, runtime_1.isDatabaseReady)())
        return next();
    const token = req.headers.authorization?.slice(7);
    if (!token)
        return next();
    try {
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const user = await database_1.prisma.user.findUnique({ where: { id: payload.userId }, select: { id: true, email: true } });
        if (user)
            req.user = user;
    }
    catch { }
    next();
};
exports.optionalAuth = optionalAuth;
