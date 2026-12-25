/**
 * Shared runtime configuration safe for both Node.js routes and the Edge proxy.
 * Do not import `server-only` here.
 */
export const API_BASE = (process.env.CONTENTVOICE_API_URL || "https://contentapi.lenhub.net").replace(/\/+$/, "");

export const APP_ROUTES = ["/studio", "/voices", "/plans", "/account"] as const;
export const AUTH_ROUTES = ["/login", "/signup"] as const;
export const SALES_EMAIL = "hello@maekandex.com";
