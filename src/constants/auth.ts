// Sign in settings (spec 0005). Cookie names and timing are fixed values, not environment settings.

/** The short lived access token. HttpOnly, so browser scripts never read it. */
export const ACCESS_COOKIE = 'pp_access'

/** The single use refresh token. HttpOnly, and only the Next server ever sends it to the backend. */
export const REFRESH_COOKIE = 'pp_refresh'

/** `proxy.ts` renews the access token when it has less than this many seconds left (or is missing). */
export const EARLY_REFRESH_SECONDS = 60

/** The backend's grace window for a refresh sent twice. Kept equal to its `REFRESH_REUSE_GRACE_SECONDS`. */
export const REFRESH_GRACE_SECONDS = 10

/** Field limits. They match the backend DTOs, and the password length counts Unicode code points like it does. */
export const NAME_MAX_LENGTH = 100
export const EMAIL_MAX_LENGTH = 254
export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 128
export const SIGN_IN_PASSWORD_MIN_LENGTH = 1

/** The request header that tells layouts which path is being rendered. Set by `proxy.ts`. */
export const PATHNAME_HEADER = 'x-pathname'

/** Headers the Next server forwards so the backend sees the browser's address, not the Next server's. */
export const FORWARDED_FOR_HEADER = 'x-forwarded-for'
export const CLIENT_USER_AGENT_HEADER = 'x-client-user-agent'
export const REQUEST_ID_HEADER = 'x-request-id'

/**
 * Set by `proxy.ts` (never by a browser) when renewing the session failed for a reason that is not the session's
 * fault: the backend was unreachable or answered 5xx. Layouts then show a retry instead of a sign in page.
 */
export const AUTH_UNAVAILABLE_HEADER = 'x-auth-unavailable'

/** How a role is named in the user menu. A role this app does not know shows as it came. */
export const ROLE_LABELS: Record<string, string> = {
	customer: 'Customer',
	staff: 'Staff',
	admin: 'Administrator',
}
