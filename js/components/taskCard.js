export function renderTaskCard(routine) {
  const isCompleted = routine.isCompleted;

  let countDisplay = '';
  if (routine.targetCount > 1) {
    countDisplay = `<span class="text-xs font-semibold px-2 py-1 bg-primary-100 text-primary-700 rounded-full ml-auto">
                      ${routine.currentCount} / ${routine.targetCount}
                    </span>`;
  }

  // Find appropriate icon (mock for now, could lookup category)
  const icon = 'ph-check-circle';

  return `
    <div class="card task-item flex items-center justify-between mb-3 ${isCompleted ? 'completed' : ''}"
         data-id="${routine.id}"
         data-completed="${isCompleted}">
      <div class="flex items-center gap-4">
        <div class="task-checkbox">
          <i class="ph ph-check"></i>
        </div>
        <span class="task-title text-base font-medium">${routine.name}</span>
      </div>
      ${countDisplay}
    </div>
  `;
}
