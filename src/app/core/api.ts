import { environment } from '../../environments/environment';

/** Root of every backend call. Relative in dev (proxied), absolute in production. */
export const API_BASE = `${environment.apiBase}/api`;

/** Admin-only routes, which are the ones that trigger a logout on 401/403. */
export const ADMIN_API_BASE = `${API_BASE}/admin`;
