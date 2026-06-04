import { db } from '../db/database.js';

export const AnalyticsEngine = {

  async getCompletionRate(days = 7) {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);

    // This is a simplified calculation. Ideally, we would generate the expected
    // routines for EACH of the past N days to compare against logs.
    const logs = await db.logs
      .where('completedAt')
      .between(startDate.getTime(), today.getTime())
      .toArray();

    // Group logs by day
    const logCountsByDay = {};
    logs.forEach(log => {
      logCountsByDay[log.completionDate] = (logCountsByDay[log.completionDate] || 0) + 1;
    });

    return logCountsByDay;
  },

  async getCurrentStreak() {
    // Get unique dates where at least one log occurred, sorted descending
    const logs = await db.logs.orderBy('completedAt').reverse().toArray();
    const uniqueDates = [...new Set(logs.map(l => l.completionDate))];

    if (uniqueDates.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0,0,0,0);

    // Check if there's a log today or yesterday to start counting
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (uniqueDates[0] !== todayStr && uniqueDates[0] !== yesterdayStr) {
      return 0; // Streak broken
    }

    let currentDateStr = uniqueDates[0];
    let dateObj = new Date(currentDateStr);

    for (const d of uniqueDates) {
      if (d === currentDateStr) {
        streak++;
        // move to previous day
        dateObj.setDate(dateObj.getDate() - 1);
        currentDateStr = dateObj.toISOString().split('T')[0];
      } else {
        break; // gap found
      }
    }

    return streak;
  }
};
