import { db } from '../db/database.js';

export const ExportImportService = {

  async exportData() {
    try {
      const data = {
        profile: await db.profile.toArray(),
        categories: await db.categories.toArray(),
        routines: await db.routines.toArray(),
        logs: await db.logs.toArray(),
        measurements: await db.measurements.toArray(),
        settings: await db.settings.toArray()
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `routineos-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();

      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      return true;
    } catch (e) {
      console.error("Export failed", e);
      return false;
    }
  },

  async importData(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = JSON.parse(e.target.result);

          await db.transaction('rw', db.profile, db.categories, db.routines, db.logs, db.measurements, db.settings, async () => {
            // Clear existing
            await db.profile.clear();
            await db.categories.clear();
            await db.routines.clear();
            await db.logs.clear();
            await db.measurements.clear();
            await db.settings.clear();

            // Add new
            if (data.profile) await db.profile.bulkAdd(data.profile);
            if (data.categories) await db.categories.bulkAdd(data.categories);
            if (data.routines) await db.routines.bulkAdd(data.routines);
            if (data.logs) await db.logs.bulkAdd(data.logs);
            if (data.measurements) await db.measurements.bulkAdd(data.measurements);
            if (data.settings) await db.settings.bulkAdd(data.settings);
          });

          resolve(true);
        } catch (err) {
          console.error("Import failed", err);
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }
};
