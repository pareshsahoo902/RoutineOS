import { db } from '../db/database.js';
import { FrequencyEngine } from '../services/frequencyEngine.js';
import { AnalyticsEngine } from '../services/analytics.js';
import { renderProgressRing } from '../components/progressRing.js';
import { renderTaskCard } from '../components/taskCard.js';

export default class DashboardView {
  constructor() {
    this.profile = null;
    this.routines = [];
    this.streak = 0;
  }

  async render() {
    return `<div id="dashboard-root"></div>`;
  }

  async mounted() {
    this.container = document.getElementById('dashboard-root');
    await this.loadData();
    this.renderContent();
  }

  async loadData() {
    const profileObj = await db.profile.get(1);
    this.profile = profileObj || { name: 'Friend' };

    this.routines = await FrequencyEngine.getTodaysRoutines();
    this.streak = await AnalyticsEngine.getCurrentStreak();
  }

  renderContent() {
    const completedCount = this.routines.filter(r => r.isCompleted).length;
    const totalCount = this.routines.length;

    let tasksHtml = '';
    if (totalCount === 0) {
      tasksHtml = `
        <div class="text-center py-8 text-muted">
          <i class="ph ph-sparkle text-3xl mb-2"></i>
          <p>No routines for today.</p>
          <p class="text-sm">Tap the + button to add one.</p>
        </div>
      `;
    } else {
      tasksHtml = this.routines.map(r => renderTaskCard(r)).join('');
    }

    const greeting = this.getGreeting();

    const html = `
      <header class="mb-8 flex justify-between items-center">
        <div>
          <h1 class="text-2xl">${greeting}, ${this.profile.name}</h1>
          <p class="text-secondary text-sm">Let's make today count.</p>
        </div>
        <div class="stat-card py-2 px-3 text-center">
          <div class="text-xs text-muted flex items-center gap-1">
            <i class="ph ph-fire text-accent-500"></i> Streak
          </div>
          <div class="text-lg font-bold text-text-primary">${this.streak}</div>
        </div>
      </header>

      <section class="mb-8">
        <h2 class="text-lg mb-4">Today's Progress</h2>
        <div class="card flex justify-center py-6">
          ${renderProgressRing(completedCount, totalCount)}
        </div>
      </section>

      <section>
        <h2 class="text-lg mb-4">Today's Routines</h2>
        <div class="task-list">
          ${tasksHtml}
        </div>
      </section>
    `;

    this.container.innerHTML = html;
    this.attachListeners();
  }

  getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }

  attachListeners() {
    const taskCards = document.querySelectorAll('.task-item');
    taskCards.forEach(card => {
      card.addEventListener('click', async (e) => {
        const id = parseInt(card.getAttribute('data-id'));
        const isCompleted = card.getAttribute('data-completed') === 'true';

        if (!isCompleted) {
          // Add small scale animation on click
          card.style.transform = 'scale(0.95)';
          setTimeout(() => card.style.transform = 'scale(1)', 150);

          await FrequencyEngine.logRoutine(id);

          // Re-render
          await this.loadData();
          this.renderContent();
        }
      });
    });
  }
}
