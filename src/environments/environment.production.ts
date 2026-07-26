/**
 * Production build. The admin UI is served as static files from Hostinger,
 * which has no proxy, so API calls must go to the backend's own origin.
 * No trailing slash.
 */
export const environment = {
  apiBase: 'https://api.maddiewestevents.com',
};
