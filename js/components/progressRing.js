export function renderProgressRing(completed, total) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const percentage = total === 0 ? 0 : (completed / total);
  const offset = circumference - (percentage * circumference);

  return `
    <div class="progress-ring-container">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle class="progress-ring-circle-bg" cx="60" cy="60" r="${radius}"></circle>
        <circle class="progress-ring-circle" cx="60" cy="60" r="${radius}"
                style="stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset};">
        </circle>
      </svg>
      <div class="progress-ring-text">
        <span class="progress-ring-value">${completed} / ${total}</span>
        <span class="progress-ring-label">Complete</span>
      </div>
    </div>
  `;
}
