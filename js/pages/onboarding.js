import { db } from '../db/database.js';

export default class OnboardingView {
  constructor() {
    this.step = 0;
    this.profileData = {
      name: '', age: '', gender: '', height: '', weight: '', targetWeight: ''
    };
    this.measurementData = {
      weight: '', waist: '', chest: '', biceps: '', hips: '', neck: '', bodyFat: ''
    };
    this.selectedCategories = [];
    this.customRoutines = [];
  }

  async render() {
    return `<div id="onboarding-root" class="h-full w-full"></div>`;
  }

  async mounted() {
    this.container = document.getElementById('onboarding-root');
    this.renderStep();
  }

  renderStep() {
    // Add page exit anim to current content if exists
    if (this.container.innerHTML) {
      this.container.classList.add('page-exit');
      setTimeout(() => {
        this.container.classList.remove('page-exit');
        this.injectStepContent();
      }, 150);
    } else {
      this.injectStepContent();
    }
  }

  injectStepContent() {
    let content = '';
    switch (this.step) {
      case 0: content = this.getWelcomeStep(); break;
      case 1: content = this.getProfileStep(); break;
      case 2: content = this.getMeasurementsStep(); break;
      case 3: content = this.getCategoriesStep(); break;
      case 4: content = this.getRoutineSetupStep(); break;
    }
    this.container.innerHTML = content;
    this.container.classList.add('page-enter');
    setTimeout(() => this.container.classList.remove('page-enter'), 500);
    this.attachListeners();
  }

  getWelcomeStep() {
    return `
      <div class="onboarding-container justify-center">
        <div class="flex-col items-center gap-6">
          <img src="./assets/images/splashscreen.png" alt="RoutineOS Splash" class="hero-image">
          <h1 class="text-3xl text-center mt-8">RoutineOS</h1>
          <p class="text-lg text-secondary text-center mt-4">Build consistency one day at a time.</p>
        </div>
        <div class="mt-8">
          <button id="btn-next" class="btn btn-primary">Get Started</button>
        </div>
      </div>
    `;
  }

  getProfileStep() {
    return `
      <div class="onboarding-container">
        <div>
          <h2 class="text-2xl mb-2">Let's get to know you.</h2>
          <p class="text-muted mb-6">This helps personalize your wellness journey.</p>

          <div class="input-group">
            <label class="input-label">Name</label>
            <input type="text" id="inp-name" class="input-field" placeholder="What should we call you?" value="${this.profileData.name}">
          </div>

          <div class="flex gap-4">
            <div class="input-group">
              <label class="input-label">Age</label>
              <input type="number" id="inp-age" class="input-field" placeholder="e.g. 28" value="${this.profileData.age}">
            </div>
            <div class="input-group">
              <label class="input-label">Gender</label>
              <select id="inp-gender" class="input-field">
                <option value="" disabled ${!this.profileData.gender ? 'selected' : ''}>Select</option>
                <option value="male" ${this.profileData.gender === 'male' ? 'selected' : ''}>Male</option>
                <option value="female" ${this.profileData.gender === 'female' ? 'selected' : ''}>Female</option>
                <option value="other" ${this.profileData.gender === 'other' ? 'selected' : ''}>Other</option>
              </select>
            </div>
          </div>

          <div class="input-group">
            <label class="input-label">Height (cm)</label>
            <input type="number" id="inp-height" class="input-field" placeholder="e.g. 175" value="${this.profileData.height}">
          </div>
        </div>
        <div>
          <button id="btn-next" class="btn btn-primary">Continue</button>
        </div>
      </div>
    `;
  }

  getMeasurementsStep() {
    return `
      <div class="onboarding-container">
        <div>
          <h2 class="text-2xl mb-2">Body Measurements</h2>
          <p class="text-muted mb-6">Track your physical progress. You can skip this for now.</p>

          <div class="flex gap-4">
            <div class="input-group">
              <label class="input-label">Current Weight (kg)</label>
              <input type="number" id="inp-weight" class="input-field" placeholder="e.g. 70" value="${this.measurementData.weight}">
            </div>
            <div class="input-group">
              <label class="input-label">Target Weight</label>
              <input type="number" id="inp-target-weight" class="input-field" placeholder="e.g. 65" value="${this.profileData.targetWeight}">
            </div>
          </div>

          <div class="flex gap-4">
            <div class="input-group">
              <label class="input-label">Waist (cm)</label>
              <input type="number" id="inp-waist" class="input-field" value="${this.measurementData.waist}">
            </div>
            <div class="input-group">
              <label class="input-label">Chest (cm)</label>
              <input type="number" id="inp-chest" class="input-field" value="${this.measurementData.chest}">
            </div>
          </div>
        </div>
        <div class="flex-col gap-3">
          <button id="btn-next" class="btn btn-primary">Save Measurements</button>
          <button id="btn-skip" class="btn btn-secondary">Skip for now</button>
        </div>
      </div>
    `;
  }

  getCategoriesStep() {
    const cats = [
      { id: 1, name: 'Health', icon: 'ph-heart' },
      { id: 2, name: 'Workout', icon: 'ph-barbell' },
      { id: 3, name: 'Medication', icon: 'ph-pill' },
      { id: 4, name: 'Skin Care', icon: 'ph-drop' },
      { id: 5, name: 'Self Care', icon: 'ph-flower-lotus' },
      { id: 6, name: 'Budgeting', icon: 'ph-piggy-bank' },
      { id: 7, name: 'Sleep', icon: 'ph-moon' },
      { id: 8, name: 'Learning', icon: 'ph-book-open' }
    ];

    let gridHtml = cats.map(c => `
      <div class="category-item ${this.selectedCategories.includes(c.id) ? 'selected' : ''}" data-id="${c.id}">
        <i class="ph ${c.icon}"></i>
        <span class="text-sm font-medium">${c.name}</span>
      </div>
    `).join('');

    return `
      <div class="onboarding-container">
        <div>
          <h2 class="text-2xl mb-2">What do you want to track?</h2>
          <p class="text-muted mb-4">Select the areas of life you want to focus on.</p>
          <div class="category-grid">
            ${gridHtml}
          </div>
        </div>
        <div class="mt-8">
          <button id="btn-next" class="btn btn-primary">Continue</button>
        </div>
      </div>
    `;
  }

  getRoutineSetupStep() {
    // A simplified step for adding a couple of quick daily routines to get started
    return `
      <div class="onboarding-container">
        <div>
          <h2 class="text-2xl mb-2">Set up your first routines</h2>
          <p class="text-muted mb-6">Let's start with a few daily habits.</p>

          <div class="card mb-4">
            <div class="input-group mb-0">
              <label class="input-label">Routine Name</label>
              <input type="text" id="inp-routine-1" class="input-field" placeholder="e.g. Drink Water">
            </div>
          </div>

          <div class="card mb-4">
            <div class="input-group mb-0">
              <label class="input-label">Routine Name</label>
              <input type="text" id="inp-routine-2" class="input-field" placeholder="e.g. Read 10 Pages">
            </div>
          </div>
        </div>
        <div>
          <button id="btn-next" class="btn btn-primary">Finish Setup</button>
        </div>
      </div>
    `;
  }

  attachListeners() {
    const nextBtn = document.getElementById('btn-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.handleNext());
    }

    const skipBtn = document.getElementById('btn-skip');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => this.handleNext(true));
    }

    if (this.step === 3) {
      document.querySelectorAll('.category-item').forEach(el => {
        el.addEventListener('click', (e) => {
          const item = e.currentTarget;
          const id = parseInt(item.getAttribute('data-id'));
          if (this.selectedCategories.includes(id)) {
            this.selectedCategories = this.selectedCategories.filter(x => x !== id);
            item.classList.remove('selected');
          } else {
            this.selectedCategories.push(id);
            item.classList.add('selected');
          }
        });
      });
    }
  }

  async handleNext(skip = false) {
    // Save data from current step
    if (this.step === 1) {
      this.profileData.name = document.getElementById('inp-name').value;
      this.profileData.age = document.getElementById('inp-age').value;
      this.profileData.gender = document.getElementById('inp-gender').value;
      this.profileData.height = document.getElementById('inp-height').value;

      if (!this.profileData.name) {
        alert("Please enter a name.");
        return;
      }
    } else if (this.step === 2 && !skip) {
      this.measurementData.weight = document.getElementById('inp-weight').value;
      this.profileData.targetWeight = document.getElementById('inp-target-weight').value;
      this.measurementData.waist = document.getElementById('inp-waist').value;
      this.measurementData.chest = document.getElementById('inp-chest').value;
      // We can collect others later
    } else if (this.step === 4) {
      const r1 = document.getElementById('inp-routine-1').value;
      const r2 = document.getElementById('inp-routine-2').value;
      if (r1) this.customRoutines.push(r1);
      if (r2) this.customRoutines.push(r2);
    }

    if (this.step < 4) {
      this.step++;
      this.renderStep();
    } else {
      await this.finishOnboarding();
    }
  }

  async finishOnboarding() {
    // Save all to Dexie
    await db.profile.put({ id: 1, ...this.profileData });

    // Save initial measurement if provided
    if (this.measurementData.weight || this.measurementData.waist) {
      await db.measurements.add({
        ...this.measurementData,
        recordedAt: Date.now()
      });
    }

    // Default category fallback if none selected
    let targetCatId = this.selectedCategories.length > 0 ? this.selectedCategories[0] : 1;

    // Create routines
    for (const rName of this.customRoutines) {
      await db.routines.add({
        name: rName,
        categoryId: targetCatId,
        frequencyType: 'daily',
        targetCount: 1,
        active: 1,
        createdAt: Date.now()
      });
    }

    // Navigate to Dashboard
    window.location.hash = '#/dashboard';
  }
}
