"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureLanguagesSeeded = ensureLanguagesSeeded;
const database_1 = require("../config/database");
const languageSeed_1 = require("../data/languageSeed");
/** If the DB has no languages (fresh install), insert defaults so the app works immediately. */
async function ensureLanguagesSeeded() {
    const count = await database_1.prisma.language.count();
    if (count > 0)
        return;
    console.log('No languages in database — seeding defaults…');
    for (const lang of languageSeed_1.LANGUAGE_SEED_DATA) {
        await database_1.prisma.language.upsert({
            where: { key: lang.key },
            update: { ...lang },
            create: { ...lang },
        });
    }
    console.log(`✓ Seeded ${languageSeed_1.LANGUAGE_SEED_DATA.length} languages`);
}
