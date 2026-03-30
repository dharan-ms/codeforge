"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.me = exports.login = exports.signup = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const database_1 = require("../config/database");
const signToken = (id) => jsonwebtoken_1.default.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const signup = async (req, res) => {
    const r = zod_1.z.object({ email: zod_1.z.string().email(), password: zod_1.z.string().min(6), name: zod_1.z.string().optional() }).safeParse(req.body);
    if (!r.success)
        return res.status(400).json({ message: r.error.errors[0].message });
    if (await database_1.prisma.user.findUnique({ where: { email: r.data.email } }))
        return res.status(409).json({ message: 'Email already registered' });
    const user = await database_1.prisma.user.create({
        data: { ...r.data, password: await bcryptjs_1.default.hash(r.data.password, 12) },
        select: { id: true, email: true, name: true, createdAt: true },
    });
    res.status(201).json({ token: signToken(user.id), user });
};
exports.signup = signup;
const login = async (req, res) => {
    const r = zod_1.z.object({ email: zod_1.z.string().email(), password: zod_1.z.string() }).safeParse(req.body);
    if (!r.success)
        return res.status(400).json({ message: r.error.errors[0].message });
    const user = await database_1.prisma.user.findUnique({ where: { email: r.data.email } });
    if (!user || !(await bcryptjs_1.default.compare(r.data.password, user.password)))
        return res.status(401).json({ message: 'Invalid email or password' });
    res.json({ token: signToken(user.id), user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt } });
};
exports.login = login;
const me = async (req, res) => {
    const user = await database_1.prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, email: true, name: true, createdAt: true } });
    res.json(user);
};
exports.me = me;
