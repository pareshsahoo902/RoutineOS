export class Router {
  constructor(routes, defaultRoute = '/') {
    this.routes = routes;
    this.defaultRoute = defaultRoute;
    this.currentView = null;

    // Listen to hash changes
    window.addEventListener('hashchange', () => this.handleRoute());
  }

  async init() {
    await this.handleRoute();
  }

  async handleRoute() {
    let path = window.location.hash.slice(1) || this.defaultRoute;

    // Clean up trailing slash
    if (path.length > 1 && path.endsWith('/')) {
      path = path.slice(0, -1);
    }

    const route = this.routes[path] || this.routes[this.defaultRoute];
    const viewContainer = document.getElementById('router-view');

    // Run unmount of current view if exists
    if (this.currentView && this.currentView.unmount) {
      await this.currentView.unmount();
    }

    // Add exit animation class temporarily
    viewContainer.classList.add('page-exit');

    setTimeout(async () => {
      // Clear container
      viewContainer.innerHTML = '';
      viewContainer.classList.remove('page-exit');

      // Load new view
      const viewInstance = typeof route.view === 'function' ? new route.view() : route.view;
      this.currentView = viewInstance;

      if (viewInstance.render) {
        viewContainer.innerHTML = await viewInstance.render();
      }

      if (viewInstance.mounted) {
        await viewInstance.mounted();
      }

      viewContainer.classList.add('page-enter');
      setTimeout(() => viewContainer.classList.remove('page-enter'), 500);

      // Dispatch event for App to update nav UI
      document.dispatchEvent(new CustomEvent('routeChanged', { detail: { path } }));

    }, 150); // Match exit transition duration
  }

  navigate(path) {
    window.location.hash = path;
  }
}
