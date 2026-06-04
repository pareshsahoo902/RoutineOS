import { db } from '../db/database.js';

/**
 * Determines if a given routine should be active for a given date.
 */
export const FrequencyEngine = {

  /**
   * Get all routines due for a specific date
   * @param {Date} date
   * @returns {Promise<Array>} Array of routines with target counts
   */
  async getRoutinesForDate(date) {
    const allRoutines = await db.routines.where({ active: 1 }).toArray();
    const dayOfWeek = date.getDay(); // 0 (Sun) to 6 (Sat)
    const dayOfMonth = date.getDate();

    return allRoutines.filter(routine => {
      // "daily" applies every day
      if (routine.frequencyType === 'daily') {
        return true;
      }

      // "weekly" checks if the current day of week is in the allowed days array
      if (routine.frequencyType === 'weekly' && routine.daysOfWeek) {
        return routine.daysOfWeek.includes(dayOfWeek);
      }

      // "monthly" checks if current day of month matches
      if (routine.frequencyType === 'monthly' && routine.dayOfMonth) {
        return routine.dayOfMonth === dayOfMonth;
      }

      return false;
    });
  },

  /**
   * Get today's routines, augmented with completion counts
   */
  async getTodaysRoutines() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const routines = await this.getRoutinesForDate(today);

    // Fetch logs for today
    const logs = await db.logs
      .where('completedAt')
      .between(today.getTime(), endOfDay.getTime())
      .toArray();

    // Attach current count to routines
    return routines.map(routine => {
      const routineLogs = logs.filter(log => log.routineId === routine.id);
      return {
        ...routine,
        currentCount: routineLogs.length,
        isCompleted: routineLogs.length >= routine.targetCount
      };
    });
  },

  /**
   * Log a completion for a routine
   */
  async logRoutine(routineId) {
    await db.logs.add({
      routineId: routineId,
      completedAt: Date.now(),
      completionDate: new Date().toISOString().split('T')[0] // YYYY-MM-DD
    });
  }
};
