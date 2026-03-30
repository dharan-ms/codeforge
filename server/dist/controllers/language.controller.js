"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLanguageTemplate = exports.getLanguages = void 0;
const database_1 = require("../config/database");
const runtime_1 = require("../config/runtime");
const languageSeed_1 = require("../data/languageSeed");
const fallbackLanguages = languageSeed_1.LANGUAGE_SEED_DATA.map((l) => ({
    id: `fallback-${l.key}`,
    name: l.name,
    key: l.key,
    fileName: l.fileName,
    template: l.template,
    version: l.version ?? undefined,
    sortOrder: l.sortOrder,
}));
const getLanguages = async (_req, res) => {
    if (!(0, runtime_1.isDatabaseReady)()) {
        res.json(fallbackLanguages);
        return;
    }
    try {
        const languages = await database_1.prisma.language.findMany({
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
            select: { id: true, name: true, key: true, fileName: true, template: true, version: true, sortOrder: true },
        });
        res.json(languages.length ? languages : fallbackLanguages);
    }
    catch {
        res.json(fallbackLanguages);
    }
};
exports.getLanguages = getLanguages;
const getLanguageTemplate = async (req, res) => {
    if (!(0, runtime_1.isDatabaseReady)()) {
        const lang = fallbackLanguages.find((l) => l.key === req.params.key);
        if (!lang)
            return res.status(404).json({ message: 'Language not found' });
        return res.json({ template: lang.template, name: lang.name, key: lang.key });
    }
    const lang = await database_1.prisma.language.findUnique({
        where: { key: req.params.key },
        select: { template: true, name: true, key: true },
    });
    if (!lang)
        return res.status(404).json({ message: 'Language not found' });
    res.json(lang);
};
exports.getLanguageTemplate = getLanguageTemplate;
