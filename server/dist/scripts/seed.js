"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("../config/loadEnv");
const database_1 = require("../config/database");
const languageSeed_1 = require("../data/languageSeed");
async function main() {
    console.log('Seeding languages...');
    for (const lang of languageSeed_1.LANGUAGE_SEED_DATA) {
        await database_1.prisma.language.upsert({ where: { key: lang.key }, update: { ...lang }, create: { ...lang } });
        console.log(`  ✓ ${lang.name}`);
    }
    console.log(`Done! Seeded ${languageSeed_1.LANGUAGE_SEED_DATA.length} languages.`);
}
main()
    .catch((err) => {
    console.error(err);
    process.exit(1);
})
    .finally(async () => {
    await database_1.prisma.$disconnect();
});
