import '../server/src/config/loadEnv';
import { prisma } from '../server/src/config/database';
import { LANGUAGE_SEED_DATA } from '../server/src/data/languageSeed';

async function main() {
  console.log('Seeding languages...');
  for (const lang of LANGUAGE_SEED_DATA) {
    await prisma.language.upsert({ where: { key: lang.key }, update: { ...lang }, create: { ...lang } });
    console.log(`  ✓ ${lang.name}`);
  }
  console.log(`Done! Seeded ${LANGUAGE_SEED_DATA.length} languages.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
