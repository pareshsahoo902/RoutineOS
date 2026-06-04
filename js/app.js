import { db, initDatabase } from './db/database.js';
import { Router } from './router.js';

// Import Views (Empty classes for now to wire up router)
import OnboardingView from './pages/onboarding.js';
import DashboardView from './pages/dashboard.js';
import AnalyticsView from './pages/analytics.js';
import MeasurementsView from './pages/measurements.js';
import SettingsView from './pages/settings.js';
import { Modal } from './components/modal.js';

class App {
  constructor() {
    this.router = null;
    this.globalModal = null;
  }

  async init() {
    await initDatabase();
    await this.applyTheme();

    // Check if onboarding is needed
    const profileCount = await db.profile.count();
    const isFirstTime = profileCount === 0;

    const routes = {
      '/': { view: isFirstTime ? OnboardingView : DashboardView },
      '/onboarding': { view: OnboardingView },
      '/dashboard': { view: DashboardView },
      '/insights': { view: AnalyticsView },
      '/measurements': { view: MeasurementsView },
      '/settings': { view: SettingsView },
    };

    this.router = new Router(routes, isFirstTime ? '/onboarding' : '/dashboard');

    // Listen for route changes to update bottom nav
    document.addEventListener('routeChanged', (e) => this.updateNavigationUI(e.detail.path));

    await this.router.init();

    this.globalModal = new Modal('modal-container');

    // Global listeners
    document.getElementById('global-fab').addEventListener('click', () => {
      this.openGlobalMenu();
    });

    document.addEventListener('openFabModal', () => {
      this.openGlobalMenu();
    });
  }

  openGlobalMenu() {
    document.getElementById('modal-title').innerText = "Create New";
    const html = `
      <div class="flex-col gap-4">
        <button id="btn-add-routine" class="btn btn-secondary justify-start w-full" style="text-align: left;">
          <i class="ph ph-calendar-plus text-xl"></i> Add Routine
        </button>
        <button id="btn-add-measurement" class="btn btn-secondary justify-start w-full" style="text-align: left;">
          <i class="ph ph-ruler text-xl"></i> Log Measurement
        </button>
      </div>
    `;
    this.globalModal.open(html);

    document.getElementById('btn-add-routine').addEventListener('click', () => this.openRoutineForm());
    document.getElementById('btn-add-measurement').addEventListener('click', () => {
      this.globalModal.close();
      window.location.hash = '#/measurements';
    });
  }

  async openRoutineForm() {
    document.getElementById('modal-title').innerText = "New Routine";
    const categories = await db.categories.toArray();
    const catOptions = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    const html = `
      <div class="flex-col gap-4">
        <div class="input-group mb-0">
          <label class="input-label">Name</label>
          <input type="text" id="new-routine-name" class="input-field" placeholder="e.g. Drink Water">
        </div>

        <div class="input-group mb-0">
          <label class="input-label">Category</label>
          <select id="new-routine-category" class="input-field">
            ${catOptions}
          </select>
        </div>

        <div class="input-group mb-0">
          <label class="input-label">Frequency</label>
          <select id="new-routine-freq" class="input-field">
            <option value="daily">Daily</option>
            <option value="weekly">Weekly (Specific Days)</option>
            <option value="monthly">Monthly (Specific Date)</option>
          </select>
        </div>

        <!-- Weekly Options -->
        <div id="weekly-options" class="hidden flex gap-2 flex-wrap mt-2">
          ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, i) => `
            <label class="flex items-center gap-1 text-sm bg-surface-bg px-2 py-1 rounded border border-border">
              <input type="checkbox" value="${i}" class="day-checkbox"> ${d}
            </label>
          `).join('')}
        </div>

        <!-- Monthly Options -->
        <div id="monthly-options" class="hidden input-group mb-0 mt-2">
          <label class="input-label">Day of Month</label>
          <input type="number" id="new-routine-dom" class="input-field" min="1" max="31" placeholder="1-31">
        </div>

        <div class="input-group mb-4 mt-2">
          <label class="input-label">Target Count per occurrence</label>
          <input type="number" id="new-routine-target" class="input-field" value="1" min="1">
        </div>

        <button id="btn-save-routine" class="btn btn-primary">Save Routine</button>
      </div>
    `;
    this.globalModal.open(html);

    const freqSelect = document.getElementById('new-routine-freq');
    const weeklyOpts = document.getElementById('weekly-options');
    const monthlyOpts = document.getElementById('monthly-options');

    freqSelect.addEventListener('change', (e) => {
      weeklyOpts.classList.add('hidden');
      monthlyOpts.classList.add('hidden');
      if (e.target.value === 'weekly') weeklyOpts.classList.remove('hidden');
      if (e.target.value === 'monthly') monthlyOpts.classList.remove('hidden');
    });

    document.getElementById('btn-save-routine').addEventListener('click', async () => {
      const name = document.getElementById('new-routine-name').value;
      if (!name) return alert("Please enter a name");

      const categoryId = parseInt(document.getElementById('new-routine-category').value);
      const frequencyType = freqSelect.value;
      const targetCount = parseInt(document.getElementById('new-routine-target').value);

      const routineData = {
        name, categoryId, frequencyType, targetCount, active: 1, createdAt: Date.now()
      };

      if (frequencyType === 'weekly') {
        const checkedDays = Array.from(document.querySelectorAll('.day-checkbox:checked')).map(cb => parseInt(cb.value));
        if (checkedDays.length === 0) return alert("Please select at least one day");
        routineData.daysOfWeek = checkedDays;
      } else if (frequencyType === 'monthly') {
        const dom = parseInt(document.getElementById('new-routine-dom').value);
        if (!dom || dom < 1 || dom > 31) return alert("Please enter a valid day of month (1-31)");
        routineData.dayOfMonth = dom;
      }

      await db.routines.add(routineData);
      this.globalModal.close();

      // If we are on the dashboard, force reload to show it
      if (window.location.hash.includes('#/dashboard')) {
        this.router.handleRoute();
      } else {
        window.location.hash = '#/dashboard';
      }
    });
  }

  async applyTheme() {
    const themeSetting = await db.settings.get('theme');
    const theme = themeSetting ? themeSetting.value : 'light';
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }

  updateNavigationUI(path) {
    const bottomNav = document.getElementById('bottom-nav');
    const fab = document.getElementById('global-fab');

    // Hide global nav on onboarding
    if (path === '/' || path.startsWith('/onboarding')) {
      bottomNav.classList.add('hidden');
      fab.classList.add('hidden');
      return;
    }

    bottomNav.classList.remove('hidden');

    // Hide FAB on settings
    if (path === '/settings') {
      fab.classList.add('hidden');
    } else {
      fab.classList.remove('hidden');
    }

    // Update active states
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.getAttribute('data-route') === path) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }
}

function waitForDomReady() {
  return new Promise((resolve) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", resolve, { once: true });
    } else {
      resolve();
    }
  });
}

async function boot() {
  try {
    await waitForDomReady();
    window.app = new App();
    await window.app.init();
    window.__APP_READY__ = true;
    return true;
  } catch (err) {
    console.error("BOOT_FAILED", err);
    window.__APP_READY__ = false;
    // Basic fatal error display
    if (document.body) {
      document.body.innerHTML = `<div style="padding:20px; color:red;"><h1>Boot Error</h1><pre>${err.message}</pre></div>`;
    }
    return false;
  }
}

// Global error handlers
window.addEventListener("error", e => console.error("WINDOW_ERROR", e.error || e.message));
window.addEventListener("unhandledrejection", e => console.error("UNHANDLED_REJECTION", e.reason));

// Start App
window.__APP_READY_PROMISE__ = boot();
