// IndexedDB setup using Dexie.js
export const db = new Dexie('RoutineOS');

db.version(1).stores({
  profile: 'id',
  categories: '++id,name',
  routines: '++id,categoryId,name,active',
  logs: '++id,routineId,completedAt',
  measurements: '++id,recordedAt',
  settings: 'key'
});

// Seed default categories if none exist
export async function initDatabase() {
  const catCount = await db.categories.count();
  if (catCount === 0) {
    await db.categories.bulkAdd([
      { name: 'Health', icon: 'heart' },
      { name: 'Workout', icon: 'barbell' },
      { name: 'Medication', icon: 'pill' },
      { name: 'Skin Care', icon: 'drop' },
      { name: 'Self Care', icon: 'flower-lotus' },
      { name: 'Budgeting', icon: 'piggy-bank' },
      { name: 'Sleep', icon: 'moon' },
      { name: 'Learning', icon: 'book-open' },
      { name: 'Reading', icon: 'books' }
    ]);
  }

  // Setup default settings
  const themeSetting = await db.settings.get('theme');
  if (!themeSetting) {
    await db.settings.put({ key: 'theme', value: 'light' });
  }
}
