/**
 * The `exp` (whole seconds since 1970) in an access token's payload, or null when the token cannot be read.
 * It only decodes: it does NOT check the signature, and must never be used to decide who someone is. `proxy.ts`
 * uses it to decide when to renew early, and the backend still checks every token on every request. An unreadable
 * token counts as missing, so a broken cookie is renewed instead of trusted.
 */
export const readTokenExpiry = (token: string | undefined): number | null => {
	const payload = token?.split('.')[1]

	if (!payload) return null

	try {
		const claims: unknown = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))

		if (typeof claims !== 'object' || claims === null || !('exp' in claims)) return null

		return typeof claims.exp === 'number' && Number.isFinite(claims.exp) ? claims.exp : null
	} catch {
		return null
	}
}
