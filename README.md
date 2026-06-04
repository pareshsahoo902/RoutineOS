# RoutineOS

RoutineOS is a local-first Progressive Web Application (PWA) for personal life and routine tracking. It is built strictly with Vanilla HTML, CSS, and JavaScript, ensuring a lightning-fast, offline-capable experience without the need for backend infrastructure.

## Features
- **Local-First:** All data is stored locally in your browser using IndexedDB (via Dexie.js).
- **Mobile-First Design:** Optimized for a 390px viewport with a soft, calm, wellness-focused aesthetic.
- **Routines & Habits:** Track daily, weekly, or monthly routines with built-in streaks and analytics.
- **Body Measurements:** Track health metrics with visual line charts.
- **Analytics:** Visualize your progress over time using Chart.js.
- **PWA Ready:** Installable on mobile and desktop devices with full offline support via Service Workers.
- **Data Portability:** Export and import your data as a JSON file anytime.
- **Dark Mode:** A cozy, low-contrast dark mode for evening check-ins.

## Technology Stack
- Vanilla HTML5 & CSS3 (Custom Properties mapping to Tailwind-like tokens)
- Vanilla JavaScript (ES6 Modules)
- [Dexie.js](https://dexie.org/) for IndexedDB management
- [Chart.js](https://www.chartjs.org/) for analytics charts
- [Phosphor Icons](https://phosphoricons.com/) for soft, rounded SVG iconography

## Local Development
Since this project uses ES6 Modules, it must be served over HTTP/HTTPS.

1. Clone the repository.
2. Run a local static file server. For example, using Python:
   ```bash
   python3 -m http.server 8000
   ```
3. Open `http://localhost:8000` in your browser.

## GitHub Pages Deployment
RoutineOS is designed to be hosted directly on GitHub Pages.

1. Commit your code to the `main` branch.
2. Go to your repository settings in GitHub.
3. Navigate to **Pages**.
4. Select the `main` branch as the source and `/ (root)` as the folder.
5. Save. Your site will be published at `https://[your-username].github.io/[repo-name]/`.

*Note: The app uses hash-based routing (`#/dashboard`) specifically to ensure compatibility with GitHub pages without needing any 404 redirects or custom backend server rules.*

## Architecture
- `index.html`: The application shell.
- `js/app.js`: Application initialization, global state UI, and database bootstrapping.
- `js/router.js`: Custom hash-based router.
- `js/services/`: Core logic (Analytics Engine, Frequency Engine, Export/Import).
- `js/pages/`: Individual view components representing screens.
- `js/db/database.js`: IndexedDB schema and initialization.
- `css/`: Modular CSS system.
- `sw.js` & `manifest.json`: PWA configuration for caching and installability.