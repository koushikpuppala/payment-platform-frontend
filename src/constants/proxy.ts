// How many proxies stand in front of this Next server (spec 0005 AC-23). One module reads it, so `proxy.ts`
// and `backendFetch` can never disagree about how far to believe `x-forwarded-for`.

/** The setting, as the environment holds it. */
export const TRUSTED_PROXY_HOPS_ENV = 'TRUSTED_PROXY_HOPS'

/**
 * A whole number from 0 written as plain digits, else null. `abc`, `-1`, `1.5`, ` 2`, `0x1` and an empty text are
 * all refused, so a typo can never quietly become a trust setting.
 */
export const parseTrustedProxyHops = (raw: string | undefined): number | null => {
	if (raw === undefined || !/^\d+$/.test(raw)) return null

	const hops = Number(raw)

	return Number.isSafeInteger(hops) ? hops : null
}

/**
 * How many proxies add to `x-forwarded-for` in front of Next, read from the environment on each call. Unset or
 * unreadable counts as 0, which is the safe answer: believe no address a browser could have written. The start up
 * check (`lib/startupChecks.ts`) is what refuses an unreadable value, and an unset one in production.
 */
export const trustedProxyHops = (): number =>
	parseTrustedProxyHops(process.env[TRUSTED_PROXY_HOPS_ENV]) ?? 0
