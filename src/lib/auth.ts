export const AUTH_KEY = "sportric-auth";

export function loginUser() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTH_KEY, "1");
}

export function logoutUser() {
  if (typeof window === "undefined") return;
  // Remove both the legacy boolean key and the newer token key so
  // clients relying on either will be fully logged out.
  window.localStorage.removeItem(AUTH_KEY);
  window.localStorage.removeItem('sportric_token');
}

export function isAuthenticated() {
  if (typeof window === "undefined") return false;
  // Backwards-compatible: some code stores a JWT-like token under 'sportric_token'
  // while older helper functions used the boolean-like `sportric-auth` key.
  if (window.localStorage.getItem(AUTH_KEY) === "1") return true;
  return !!window.localStorage.getItem('sportric_token');
}

// Return a stable per-user storage key derived from the current auth token.
// If no token is present, returns a guest key.
export function getUserStorageKey(): string {
  if (typeof window === 'undefined') return 'sportric-athletes:guest';
  const token = window.localStorage.getItem('sportric_token');
  if (!token) return 'sportric-athletes:guest';
  try {
    const parts = token.split('.');
    if (parts.length < 2) return `sportric-athletes:${token}`;
    const body = parts[1];
    // base64url -> base64
    const b64 = body.replace(/-/g, '+').replace(/_/g, '/');
    // pad
    const pad = b64.length % 4;
    const padded = pad ? b64 + '='.repeat(4 - pad) : b64;
    const json = decodeURIComponent(Array.prototype.map.call(atob(padded), function(c: string) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    const decoded = JSON.parse(json) as any;
    const u = decoded?.username ?? decoded?.sub ?? null;
    return u ? `sportric-athletes:${u}` : `sportric-athletes:${token}`;
  } catch (e) {
    return `sportric-athletes:${token}`;
  }
}
