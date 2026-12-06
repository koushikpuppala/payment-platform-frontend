import { isIP } from 'node:net'
import { CLIENT_USER_AGENT_HEADER, FORWARDED_FOR_HEADER, REQUEST_ID_HEADER } from 'constants/auth'
import { trustedProxyHops } from 'constants/proxy'

// The warning about a header that is too short is printed once, not on every request.
let warnedAboutShortHeader = false

/**
 * The address of the browser, taken from `x-forwarded-for` only from a place no browser can write (spec 0005
 * AC-23). `hops` is how many proxies in front of Next each add the address they received, so the client is the
 * entry that many places from the right (1 is the rightmost entry, 2 the one before it). A browser can only write
 * the left side of the header, and, when Next is reached directly, the whole of it (Next fills the header only when
 * it is missing), which is why a value above 0 needs a proxy that is really there.
 *
 * Returns null, and so forwards nothing, when `hops` is 0, when the header has fewer entries than `hops`, or when
 * that entry is not one valid IP address. The backend then limits by the address of this server.
 */
const clientAddress = (header: string | null, hops: number): string | null => {
	if (hops === 0 || header === null) return null

	const entries = header.split(',').map(entry => entry.trim())

	if (entries.length < hops) {
		if (!warnedAboutShortHeader) {
			warnedAboutShortHeader = true
			console.warn(
				`${FORWARDED_FOR_HEADER} has fewer entries than TRUSTED_PROXY_HOPS (${hops}): is a proxy missing? Rate limits fall back to one shared address.`,
			)
		}

		return null
	}

	const entry = entries[entries.length - hops] ?? ''

	return isIP(entry) ? entry : null
}

/** Starts the short header warning again. For tests only. */
export const resetForwardedHeaderWarning = (): void => {
	warnedAboutShortHeader = false
}

/**
 * The headers that tell the backend who the browser is, built from the request the Next server received
 * (spec 0005 AC-14, AC-23). The backend believes them only because the service key travels with them.
 *
 * - `x-request-id`: a fresh UUID per call, which matches the id pattern the backend accepts.
 * - `x-forwarded-for`: the entry `TRUSTED_PROXY_HOPS` places from the right of the incoming header, else nothing
 *   (see `clientAddress`). Whatever else a browser put in that header is never forwarded.
 * - `x-client-user-agent`: the browser's user agent.
 */
export const buildForwardedHeaders = (
	incoming: Headers,
	hops: number = trustedProxyHops(),
): Record<string, string> => {
	const headers: Record<string, string> = { [REQUEST_ID_HEADER]: crypto.randomUUID() }
	const address = clientAddress(incoming.get(FORWARDED_FOR_HEADER), hops)
	const userAgent = incoming.get('user-agent')

	if (address) headers[FORWARDED_FOR_HEADER] = address
	if (userAgent) headers[CLIENT_USER_AGENT_HEADER] = userAgent

	return headers
}
