import type { components } from 'types/openapi.generated'
import type { CallResult, ClientErrorCode } from 'types/apiResult'

/** The tokens a sign in, register or refresh hands back. Never sent to the browser: only cookies carry them. */
export type SessionTokens = components['schemas']['SessionTokens']

/** The three roles a signed in user can have. */
export type RoleName = 'customer' | 'staff' | 'admin'

/** What `requireUser` is told about a page: the roles it is for. */
export type RequireUserOptions = {
	roles?: readonly RoleName[]
}

/** The signed in user as the backend shows them. */
export type CurrentUser = components['schemas']['AuthUser']

/** The cookie flags (`next/headers` accepts this shape). */
export type SessionCookieOptions = {
	httpOnly: true
	sameSite: 'lax'
	path: '/'
	secure: boolean
	maxAge: number
}

/** The state of a sign in or register form after the server action ran. It never holds a password or a token. */
export type AuthFormState = {
	/** One message for the whole form: wrong credentials, email taken, too many attempts, backend unreachable. */
	error?: { code: ClientErrorCode; message: string }
	/** A message under each field the server refused, keyed by the field name. */
	fieldErrors?: Partial<Record<'name' | 'email' | 'password', string>>
	/** The text to put back in the fields after a refusal (never the password). */
	values?: { name?: string; email?: string }
}

/** The raw cookie values of a request, each undefined when the cookie is missing. */
export type SessionCookieValues = {
	access?: string
	refresh?: string
}

/** What a refresh call comes back with: the new tokens, or the reason it failed. */
export type RefreshOutcome = CallResult<{ tokens: SessionTokens }>

/** One refresh kept by `sharedRefresh`: the call, and the timer that removes it once its window is over. */
export type SharedRefreshEntry = {
	outcome: Promise<RefreshOutcome>
	timer?: ReturnType<typeof setTimeout>
}

/** What `sharedRefresh` answers: the outcome for this caller, and whether this caller started the call. */
export type SharedRefreshResult = {
	outcome: RefreshOutcome
	isStarter: boolean
}

/**
 * What `getCurrentUser` answers (spec 0005 AC-21): the user, signed out (only a 401, or no access cookie), or
 * unavailable (anything else: a network failure, a timeout, a 5xx, a 429, an unreadable answer, or `proxy.ts` saying it
 * could not renew the session). Unavailable never means signed out: the visitor keeps their session.
 */
export type CurrentUserResult =
	| { status: 'user'; user: CurrentUser }
	| { status: 'signedOut' }
	| { status: 'unavailable' }
