import { prisma } from '../config/database';
import { LANGUAGE_SEED_DATA } from '../data/languageSeed';

/** If the DB has no languages (fresh install), insert defaults so the app works immediately. */
export async function ensureLanguagesSeeded(): Promise<void> {
  const count = await prisma.language.count();
  if (count > 0) return;
  console.log('No languages in database — seeding defaults…');
  for (const lang of LANGUAGE_SEED_DATA) {
    await prisma.language.upsert({
      where: { key: lang.key },
      update: { ...lang },
      create: { ...lang },
    });
  }
  console.log(`✓ Seeded ${LANGUAGE_SEED_DATA.length} languages`);
}
