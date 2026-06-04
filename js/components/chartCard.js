export function renderChartCard(canvasId, title) {
  return `
    <div class="card mb-6">
      <h3 class="text-base font-semibold mb-4">${title}</h3>
      <div style="position: relative; height: 200px; width: 100%;">
        <canvas id="${canvasId}"></canvas>
      </div>
    </div>
  `;
}
