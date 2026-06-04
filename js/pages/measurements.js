import { db } from '../db/database.js';
import { renderChartCard } from '../components/chartCard.js';

export default class MeasurementsView {
  constructor() {
    this.measurements = [];
    this.activeMetric = 'weight'; // Default metric
    this.chartInstance = null;
  }

  async render() {
    return `<div id="measurements-root"></div>`;
  }

  async mounted() {
    this.container = document.getElementById('measurements-root');
    await this.loadData();
    this.renderContent();
  }

  async loadData() {
    this.measurements = await db.measurements.orderBy('recordedAt').toArray();
  }

  renderContent() {
    const metrics = [
      { id: 'weight', label: 'Weight' },
      { id: 'waist', label: 'Waist' },
      { id: 'chest', label: 'Chest' },
      { id: 'bodyFat', label: 'Body Fat %' }
    ];

    const metricTabs = metrics.map(m => `
      <button class="px-3 py-1 rounded-full text-sm font-medium transition-colors
        ${this.activeMetric === m.id ? 'bg-primary-500 text-white' : 'bg-surface-bg border border-border text-text-secondary'}"
        data-metric="${m.id}">
        ${m.label}
      </button>
    `).join('');

    const html = `
      <header class="mb-6 flex justify-between items-center">
        <div>
          <h1 class="text-2xl">Measurements</h1>
          <p class="text-secondary text-sm">Track your physical changes.</p>
        </div>
        <button id="btn-add-measure" class="btn btn-primary" style="width: auto; padding: 6px 12px; font-size: 14px;">
          <i class="ph ph-plus"></i> Add
        </button>
      </header>

      <div class="flex gap-2 mb-6 overflow-x-auto pb-2" style="scrollbar-width: none;" id="metric-tabs">
        ${metricTabs}
      </div>

      ${renderChartCard('metric-chart', metrics.find(m => m.id === this.activeMetric).label + ' Trend')}

      <section class="mt-8">
        <h3 class="text-lg mb-4">History</h3>
        <div id="history-list" class="flex-col gap-2">
          ${this.renderHistory()}
        </div>
      </section>
    `;

    this.container.innerHTML = html;
    this.attachListeners();
    this.initChart();
  }

  renderHistory() {
    if (this.measurements.length === 0) {
      return `<p class="text-muted text-sm">No measurements recorded yet.</p>`;
    }

    // Reverse for UI so newest is on top
    const sorted = [...this.measurements].reverse();

    return sorted.map(m => {
      const date = new Date(m.recordedAt).toLocaleDateString();
      const val = m[this.activeMetric] ? `${m[this.activeMetric]}` : '-';
      return `
        <div class="card flex justify-between items-center py-3 mb-2">
          <span class="text-secondary text-sm">${date}</span>
          <span class="font-semibold text-lg">${val}</span>
        </div>
      `;
    }).join('');
  }

  attachListeners() {
    const tabs = document.querySelectorAll('#metric-tabs button');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        this.activeMetric = e.target.getAttribute('data-metric');
        this.renderContent(); // Re-render whole view to swap active tab and chart
      });
    });

    document.getElementById('btn-add-measure').addEventListener('click', () => {
      // Mock logic: Prompt for a new value for the active metric
      const val = prompt(`Enter new value for ${this.activeMetric}:`);
      if (val) {
        const newRecord = { recordedAt: Date.now() };
        newRecord[this.activeMetric] = parseFloat(val);
        db.measurements.add(newRecord).then(() => {
          this.loadData().then(() => this.renderContent());
        });
      }
    });
  }

  initChart() {
    const ctx = document.getElementById('metric-chart').getContext('2d');

    // Filter data for the active metric
    const validData = this.measurements.filter(m => m[this.activeMetric] != null);
    const labels = validData.map(m => new Date(m.recordedAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}));
    const data = validData.map(m => m[this.activeMetric]);

    const isDark = document.body.classList.contains('dark-theme');
    const textColor = isDark ? '#BFAECB' : '#6B6276';
    const gridColor = isDark ? '#3A324A' : '#EAE6EF';

    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    this.chartInstance = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: this.activeMetric,
          data: data,
          borderColor: '#F38CA8', // Secondary Pink
          backgroundColor: 'rgba(243, 140, 168, 0.2)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#F38CA8'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { ticks: { color: textColor }, grid: { color: gridColor } },
          x: { ticks: { color: textColor }, grid: { display: false } }
        }
      }
    });
  }
}
