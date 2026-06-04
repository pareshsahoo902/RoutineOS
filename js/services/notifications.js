/**
 * Notifications Service
 * Currently a stub for future Push API integration.
 * In a fully local PWA without a backend, we can use the Notifications API
 * to schedule local notifications if the Service Worker supports it,
 * or simply request permission for future use.
 */
export const NotificationsService = {
  async requestPermission() {
    if (!('Notification' in window)) {
      console.warn("This browser does not support desktop notification");
      return false;
    }

    if (Notification.permission === "granted") {
      return true;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }

    return false;
  },

  async showLocalNotification(title, body) {
    const hasPermission = await this.requestPermission();
    if (hasPermission) {
      new Notification(title, {
        body: body,
        icon: './assets/icons/icon.png'
      });
    }
  }
};
