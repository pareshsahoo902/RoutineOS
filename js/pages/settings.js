import { db } from '../db/database.js';
import { ExportImportService } from '../services/exportImport.js';

export default class SettingsView {
  constructor() {
    this.isDark = false;
  }

  async render() {
    return `<div id="settings-root"></div>`;
  }

  async mounted() {
    this.container = document.getElementById('settings-root');
    const themeSetting = await db.settings.get('theme');
    this.isDark = themeSetting ? themeSetting.value === 'dark' : false;
    this.renderContent();
  }

  renderContent() {
    const html = `
      <header class="mb-6">
        <h1 class="text-2xl">Settings</h1>
      </header>

      <section class="mb-6">
        <div class="card flex justify-between items-center mb-3">
          <div class="flex items-center gap-3">
            <i class="ph ph-moon text-xl text-secondary"></i>
            <span class="font-medium">Dark Mode</span>
          </div>
          <div id="theme-toggle" class="toggle-switch ${this.isDark ? 'active' : ''}"></div>
        </div>
      </section>

      <section class="mb-6">
        <h3 class="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">Data Management</h3>

        <div class="card mb-3" id="btn-export" style="cursor:pointer;">
          <div class="flex items-center gap-3">
            <i class="ph ph-download-simple text-xl text-secondary"></i>
            <span class="font-medium">Export Data</span>
          </div>
        </div>

        <div class="card mb-3" style="position:relative; cursor:pointer;">
          <div class="flex items-center gap-3">
            <i class="ph ph-upload-simple text-xl text-secondary"></i>
            <span class="font-medium">Import Data</span>
          </div>
          <input type="file" id="inp-import" accept=".json" style="position:absolute; top:0; left:0; width:100%; height:100%; opacity:0; cursor:pointer;">
        </div>
      </section>

      <section>
        <h3 class="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">Danger Zone</h3>
        <button id="btn-reset" class="btn btn-outline" style="border-color: var(--color-danger-500); color: var(--color-danger-500);">
          Reset All Data
        </button>
      </section>
    `;

    this.container.innerHTML = html;
    this.attachListeners();
  }

  attachListeners() {
    const toggle = document.getElementById('theme-toggle');
    toggle.addEventListener('click', async () => {
      this.isDark = !this.isDark;
      toggle.classList.toggle('active', this.isDark);

      const themeVal = this.isDark ? 'dark' : 'light';
      await db.settings.put({ key: 'theme', value: themeVal });

      if (this.isDark) {
        document.body.classList.add('dark-theme');
      } else {
        document.body.classList.remove('dark-theme');
      }
    });

    document.getElementById('btn-export').addEventListener('click', async () => {
      await ExportImportService.exportData();
    });

    document.getElementById('inp-import').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        await ExportImportService.importData(file);
        alert("Data imported successfully! The app will now reload.");
        window.location.reload();
      } catch (err) {
        alert("Failed to import data.");
      }
    });

    document.getElementById('btn-reset').addEventListener('click', async () => {
      if (confirm("Are you sure you want to delete all your data? This cannot be undone.")) {
        await db.delete();
        window.location.reload();
      }
    });
  }
}
