import { AnalyticsEngine } from '../services/analytics.js';
import { renderChartCard } from '../components/chartCard.js';

export default class AnalyticsView {
  async render() {
    return `<div id="analytics-root"></div>`;
  }

  async mounted() {
    this.container = document.getElementById('analytics-root');
    this.renderContent();
  }

  async renderContent() {
    const streak = await AnalyticsEngine.getCurrentStreak();
    // Get last 7 days completion rate
    const completions = await AnalyticsEngine.getCompletionRate(7);

    // Generate labels for last 7 days
    const labels = [];
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const shortDate = d.toLocaleDateString(undefined, { weekday: 'short' });
      labels.push(shortDate);
      data.push(completions[dateStr] || 0);
    }

    const html = `
      <header class="mb-6">
        <h1 class="text-2xl">Insights</h1>
        <p class="text-secondary text-sm">Your consistency over time.</p>
      </header>

      <div class="grid flex gap-4 mb-6">
        <div class="stat-card flex-1">
          <div class="text-xs text-muted mb-1">Current Streak</div>
          <div class="stat-value">${streak} Days</div>
        </div>
        <div class="stat-card flex-1">
          <div class="text-xs text-muted mb-1">Total Logs (7d)</div>
          <div class="stat-value text-secondary-500">${data.reduce((a, b) => a + b, 0)}</div>
        </div>
      </div>

      ${renderChartCard('weekly-chart', 'Completions (Last 7 Days)')}
    `;

    this.container.innerHTML = html;
    this.initCharts(labels, data);
  }

  initCharts(labels, data) {
    const ctx = document.getElementById('weekly-chart').getContext('2d');

    // Check if dark theme
    const isDark = document.body.classList.contains('dark-theme');
    const textColor = isDark ? '#BFAECB' : '#6B6276';
    const gridColor = isDark ? '#3A324A' : '#EAE6EF';

    // Chart.js requires global window.Chart if loaded via CDN
    new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Completed Routines',
          data: data,
          backgroundColor: '#885CD9',
          borderRadius: 4,
          barThickness: 16
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0, color: textColor },
            grid: { color: gridColor }
          },
          x: {
            ticks: { color: textColor },
            grid: { display: false }
          }
        }
      }
    });
  }
}
