import { parseTrustedProxyHops, TRUSTED_PROXY_HOPS_ENV } from 'constants/proxy'
import type { StartupEnvironment } from 'types/startup'

/**
 * What is wrong with the settings, as sentences, or an empty list (spec 0005 AC-23). Run once by
 * `instrumentation.ts` when the server starts, and never during `next build`.
 *
 * - `TRUSTED_PROXY_HOPS` that is set but is not a whole number is refused in every environment.
 * - `TRUSTED_PROXY_HOPS` that is not set is refused in production only (0 is a valid, explicit answer), because
 *   without a stated proxy count every per address rate limit either trusts a header a browser can write, or lumps
 *   all customers into one bucket, and neither should happen by accident.
 */
export const startupProblems = (env: StartupEnvironment): string[] => {
	const raw = env[TRUSTED_PROXY_HOPS_ENV]

	if (raw !== undefined && parseTrustedProxyHops(raw) === null)
		return [
			`${TRUSTED_PROXY_HOPS_ENV} must be a whole number from 0 (the number of proxies in front of this server), not "${raw}"`,
		]

	if (raw === undefined && env.NODE_ENV === 'production')
		return [
			`${TRUSTED_PROXY_HOPS_ENV} is not set: say how many proxies stand in front of this server (0 if none, which makes every customer share one rate limit address)`,
		]

	return []
}
