/**
 * Typed registry of ContentVoice OpenAPI 3.1.0 endpoints and request schemas.
 * Safe for import anywhere (no `server-only`).
 */

export const ENDPOINTS = {
  auth: {
    register: "/api/v1/auth/register",
    verifyEmail: "/api/v1/auth/email/verify",
    resendEmail: "/api/v1/auth/email/resend",
    login: "/api/v1/auth/login",
    refresh: "/api/v1/auth/refresh",
    me: "/api/v1/auth/me",
    rotateApiKey: "/api/v1/auth/api-key/rotate",
    revokeApiKey: "/api/v1/auth/api-key/revoke",
    changePassword: "/api/v1/auth/password/change",
    forgotPassword: "/api/v1/auth/password/forgot",
    resetPassword: "/api/v1/auth/password/reset",
  },
  admin: {
    bootstrap: "/api/admin/bootstrap",
    login: "/api/admin/login",
    refresh: "/api/admin/refresh",
    me: "/api/admin/me",
    admins: "/api/admin/admins",
    dashboard: "/api/admin/dashboard",
    users: "/api/admin/users",
    user: (userId: number | string) => `/api/admin/users/${encodeURIComponent(String(userId))}`,
    userUsage: (userId: number | string) => `/api/admin/users/${encodeURIComponent(String(userId))}/usage`,
    userStatus: (userId: number | string) => `/api/admin/users/${encodeURIComponent(String(userId))}/status`,
    userRevokeKey: (userId: number | string) => `/api/admin/users/${encodeURIComponent(String(userId))}/api-key/revoke`,
    userAdjustUnits: (userId: number | string) => `/api/admin/users/${encodeURIComponent(String(userId))}/units/adjust`,
    userPlan: (userId: number | string) => `/api/admin/users/${encodeURIComponent(String(userId))}/plan`,
    plans: "/api/admin/plans",
    plan: (planId: number | string) => `/api/admin/plans/${encodeURIComponent(String(planId))}`,
    voicePresets: "/api/admin/voice-presets",
    voicePreset: (presetId: number | string) => `/api/admin/voice-presets/${encodeURIComponent(String(presetId))}`,
    voicePresetPrice: (presetId: number | string) => `/api/admin/voice-presets/${encodeURIComponent(String(presetId))}/price`,
    payments: "/api/admin/payments",
    paymentStatus: (paymentId: number | string) => `/api/admin/payments/${encodeURIComponent(String(paymentId))}/status`,
    ledger: "/api/admin/ledger",
    audit: "/api/admin/audit",
  },
  userVoice: {
    gttsOptions: "/api/v1/user/gtts/options",
    voicesList: "/api/v1/voices/list",
    voiceProfile: "/api/v1/user/voice-profile",
    voiceProfileById: (profileId: number | string) => `/api/v1/user/voice-profiles/${encodeURIComponent(String(profileId))}`,
    voices: "/api/v1/user/voices",
    purchaseVoice: (presetId: number | string) => `/api/v1/user/voices/${encodeURIComponent(String(presetId))}/purchase`,
    completeDemoVoicePurchase: (reference: string) => `/api/v1/user/voices/purchases/demo/${encodeURIComponent(reference)}/complete`,
    speech: "/api/v1/user/speech",
    gttsSpeech: "/api/v1/user/gtts/speech",
    gttsSpeechPreview: "/api/v1/user/gtts/speech/preview",
  },
  devVoice: {
    preview: (token: string) => `/api/v1/preview/${encodeURIComponent(token)}`,
    gttsOptions: "/api/v1/gtts/options",
    userVoicesList: "/api/v1/user/voices/list",
    voices: "/api/v1/voices",
    voiceProfile: "/api/v1/voice-profile",
    speech: "/api/v1/speech",
    speechPreview: "/api/v1/speech/preview",
    gttsSpeech: "/api/v1/gtts/speech",
    gttsSpeechPreview: "/api/v1/gtts/speech/preview",
  },
  payments: {
    plans: "/api/v1/plans",
    demoCheckout: "/api/v1/payments/demo/checkout",
    completeDemoCheckout: (reference: string) => `/api/v1/payments/demo/${encodeURIComponent(reference)}/complete`,
    payments: "/api/v1/payments",
    ledger: "/api/v1/ledger",
  },
  editor: {
    create: (engine: "gtts" | "clone") => `/api/v1/user/${engine}/editor/create`,
    page: (engine: "gtts" | "clone") => `/api/v1/user/${engine}/editor`,
  },
  system: {
    health: "/health",
    serviceInfo: "/",
    editor: "/editor",
  },
} as const;

/* ───────── OpenAPI component request schemas ───────── */

export type RegisterInput = { full_name: string; email: string; password: string };
export type VerifyEmailInput = { email: string; code: string };
export type ForgotPasswordInput = { email: string };
export type LoginInput = { email: string; password: string };
export type RefreshTokenInput = { refresh_token: string };
export type ChangePasswordInput = { current_password: string; new_password: string };
export type ResetPasswordInput = { email: string; code: string; new_password: string };

export type SpeechExpression = "natural" | "energetic" | "calm";
export type SpeechInput = {
  text: string;
  language?: string;
  voice_id?: number | null;
  voice_profile_id?: number | null;
  speed?: number;
  expression?: SpeechExpression | null;
};

export type GTTSSpeechInput = {
  text: string;
  language?: string;
  tld?: string;
  slow?: boolean;
  speed?: number;
};

export type DemoCheckoutInput = { plan_id: number };

export type AdminCreateInput = { email: string; full_name: string; password: string; is_superadmin?: boolean };
export type CreateUserInput = { email: string; full_name: string; password: string; plan_id?: number | null };
export type UserStatusInput = { is_active: boolean };
export type UnitAdjustmentInput = { amount: number; token_source?: "free" | "purchased"; reason: string };
export type PlanAssignmentInput = { plan_id: number; reason: string };
export type PaymentCreateInput = {
  user_id: number;
  plan_id?: number | null;
  voice_preset_id?: number | null;
  provider: string;
  provider_reference: string;
  amount_minor: number;
  currency: string;
  status?: "pending" | "failed";
  reason: string;
};
export type PaymentStatusInput = { status: "failed"; reason: string };

/* ───────── Strict allowlist for /api/admin-api/[...path] proxy ───────── */

const POSITIVE_INT = /^\d+$/;

const ADMIN_ROUTE_RULES: { method: string; match: (segs: string[]) => boolean }[] = [
  { method: "GET", match: (s) => s.length === 1 && s[0] === "me" },
  { method: "GET", match: (s) => s.length === 1 && s[0] === "dashboard" },
  { method: "POST", match: (s) => s.length === 1 && s[0] === "admins" },
  { method: "GET", match: (s) => s.length === 1 && s[0] === "users" },
  { method: "POST", match: (s) => s.length === 1 && s[0] === "users" },
  { method: "GET", match: (s) => s.length === 2 && s[0] === "users" && POSITIVE_INT.test(s[1]) },
  { method: "GET", match: (s) => s.length === 3 && s[0] === "users" && POSITIVE_INT.test(s[1]) && s[2] === "usage" },
  { method: "PATCH", match: (s) => s.length === 3 && s[0] === "users" && POSITIVE_INT.test(s[1]) && s[2] === "status" },
  { method: "POST", match: (s) => s.length === 4 && s[0] === "users" && POSITIVE_INT.test(s[1]) && s[2] === "api-key" && s[3] === "revoke" },
  { method: "POST", match: (s) => s.length === 4 && s[0] === "users" && POSITIVE_INT.test(s[1]) && s[2] === "units" && s[3] === "adjust" },
  { method: "POST", match: (s) => s.length === 3 && s[0] === "users" && POSITIVE_INT.test(s[1]) && s[2] === "plan" },
  { method: "GET", match: (s) => s.length === 1 && s[0] === "plans" },
  { method: "POST", match: (s) => s.length === 1 && s[0] === "plans" },
  { method: "PATCH", match: (s) => s.length === 2 && s[0] === "plans" && POSITIVE_INT.test(s[1]) },
  { method: "DELETE", match: (s) => s.length === 2 && s[0] === "plans" && POSITIVE_INT.test(s[1]) },
  { method: "GET", match: (s) => s.length === 1 && s[0] === "voice-presets" },
  { method: "POST", match: (s) => s.length === 1 && s[0] === "voice-presets" },
  { method: "PATCH", match: (s) => s.length === 3 && s[0] === "voice-presets" && POSITIVE_INT.test(s[1]) && s[2] === "price" },
  { method: "DELETE", match: (s) => s.length === 2 && s[0] === "voice-presets" && POSITIVE_INT.test(s[1]) },
  { method: "GET", match: (s) => s.length === 1 && s[0] === "payments" },
  { method: "POST", match: (s) => s.length === 1 && s[0] === "payments" },
  { method: "PATCH", match: (s) => s.length === 3 && s[0] === "payments" && POSITIVE_INT.test(s[1]) && s[2] === "status" },
  { method: "GET", match: (s) => s.length === 1 && s[0] === "ledger" },
  { method: "GET", match: (s) => s.length === 1 && s[0] === "audit" },
];

export function isAllowedAdminPath(method: string, segments: string[]): boolean {
  if (!segments.length) return false;
  if (segments.some((p) => !p || p === "." || p === ".." || p.includes("/") || p.includes("\\"))) {
    return false;
  }
  const upper = method.toUpperCase();
  return ADMIN_ROUTE_RULES.some((rule) => rule.method === upper && rule.match(segments));
}
