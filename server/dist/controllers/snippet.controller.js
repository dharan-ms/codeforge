"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.togglePin = exports.getSharedSnippet = exports.shareSnippet = exports.deleteSnippet = exports.updateSnippet = exports.getSnippetById = exports.getSnippets = exports.createSnippet = void 0;
const zod_1 = require("zod");
const nanoid_1 = require("nanoid");
const database_1 = require("../config/database");
const snippetSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(200).default('Untitled'),
    code: zod_1.z.string().min(1).max(100_000),
    languageKey: zod_1.z.string().min(1),
    stdin: zod_1.z.string().max(10_000).optional().default(''),
    isPublic: zod_1.z.boolean().optional().default(false),
});
const createSnippet = async (req, res) => {
    const r = snippetSchema.safeParse(req.body);
    if (!r.success)
        return res.status(400).json({ message: r.error.errors[0].message });
    const lang = await database_1.prisma.language.findUnique({ where: { key: r.data.languageKey } });
    if (!lang)
        return res.status(400).json({ message: 'Invalid language' });
    const snippet = await database_1.prisma.snippet.create({ data: { ...r.data, userId: req.user.id } });
    res.status(201).json(snippet);
};
exports.createSnippet = createSnippet;
const getSnippets = async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const where = { userId: req.user.id };
    if (req.query.search)
        where.title = { contains: req.query.search, mode: 'insensitive' };
    if (req.query.language)
        where.languageKey = req.query.language;
    const [snippets, total] = await Promise.all([
        database_1.prisma.snippet.findMany({
            where, orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
            skip: (page - 1) * limit, take: limit,
            select: { id: true, title: true, languageKey: true, isPublic: true, isPinned: true, shareSlug: true, createdAt: true, updatedAt: true, code: true, stdin: true },
        }),
        database_1.prisma.snippet.count({ where }),
    ]);
    res.json({ snippets, total, page, limit });
};
exports.getSnippets = getSnippets;
const getSnippetById = async (req, res) => {
    const s = await database_1.prisma.snippet.findUnique({ where: { id: req.params.id } });
    if (!s)
        return res.status(404).json({ message: 'Snippet not found' });
    if (s.userId !== req.user.id && !s.isPublic)
        return res.status(403).json({ message: 'Forbidden' });
    res.json(s);
};
exports.getSnippetById = getSnippetById;
const updateSnippet = async (req, res) => {
    const s = await database_1.prisma.snippet.findUnique({ where: { id: req.params.id } });
    if (!s)
        return res.status(404).json({ message: 'Not found' });
    if (s.userId !== req.user.id)
        return res.status(403).json({ message: 'Forbidden' });
    const r = snippetSchema.partial().safeParse(req.body);
    if (!r.success)
        return res.status(400).json({ message: r.error.errors[0].message });
    res.json(await database_1.prisma.snippet.update({ where: { id: req.params.id }, data: r.data }));
};
exports.updateSnippet = updateSnippet;
const deleteSnippet = async (req, res) => {
    const s = await database_1.prisma.snippet.findUnique({ where: { id: req.params.id } });
    if (!s)
        return res.status(404).json({ message: 'Not found' });
    if (s.userId !== req.user.id)
        return res.status(403).json({ message: 'Forbidden' });
    await database_1.prisma.snippet.delete({ where: { id: req.params.id } });
    res.status(204).send();
};
exports.deleteSnippet = deleteSnippet;
const shareSnippet = async (req, res) => {
    const s = await database_1.prisma.snippet.findUnique({ where: { id: req.params.id } });
    if (!s)
        return res.status(404).json({ message: 'Not found' });
    if (s.userId !== req.user.id)
        return res.status(403).json({ message: 'Forbidden' });
    const shareSlug = s.shareSlug || (0, nanoid_1.nanoid)(10);
    const updated = await database_1.prisma.snippet.update({ where: { id: req.params.id }, data: { isPublic: true, shareSlug } });
    res.json({ shareSlug: updated.shareSlug, url: `/share/${updated.shareSlug}` });
};
exports.shareSnippet = shareSnippet;
const getSharedSnippet = async (req, res) => {
    const s = await database_1.prisma.snippet.findUnique({
        where: { shareSlug: req.params.slug },
        select: { id: true, title: true, code: true, languageKey: true, stdin: true, isPublic: true, shareSlug: true, createdAt: true, user: { select: { name: true } } },
    });
    if (!s || !s.isPublic)
        return res.status(404).json({ message: 'Shared snippet not found' });
    res.json(s);
};
exports.getSharedSnippet = getSharedSnippet;
const togglePin = async (req, res) => {
    const s = await database_1.prisma.snippet.findUnique({ where: { id: req.params.id } });
    if (!s)
        return res.status(404).json({ message: 'Not found' });
    if (s.userId !== req.user.id)
        return res.status(403).json({ message: 'Forbidden' });
    res.json(await database_1.prisma.snippet.update({ where: { id: req.params.id }, data: { isPinned: !s.isPinned } }));
};
exports.togglePin = togglePin;
