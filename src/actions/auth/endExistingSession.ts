import 'server-only'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { readSessionCookies } from 'lib/session'

/**
 * Ends the session this browser already holds, on the backend, on a best effort basis (spec 0005 AC-21, AC-22).
 * Used before new cookies are set (sign in, register) so an old session does not stay live after someone signs in
 * as another user, and by sign out. It never throws and never blocks: if the backend cannot be reached the failure
 * is logged and the caller goes on. Nothing secret is logged, only the error code. A loader, not a server action.
 */
export const endExistingSession = async (): Promise<void> => {
	const { refresh } = await readSessionCookies()

	if (!refresh) return

	const result = await call(api.POST('/api/v1/auth/logout', { body: { refreshToken: refresh } }))

	if (!result.ok)
		console.error('Could not end the earlier session on the backend', {
			code: result.code,
			requestId: result.requestId,
		})
}
