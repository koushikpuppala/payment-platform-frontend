// covers: spec 0005 AC-14, AC-23 (what the Next server tells the backend about the browser)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildForwardedHeaders, resetForwardedHeaderWarning } from './forwardedHeaders'

const headers = (value: Record<string, string>) => new Headers(value)

beforeEach(() => resetForwardedHeaderWarning())
afterEach(() => vi.restoreAllMocks())

describe('the address, with a trusted proxy count', () => {
	it('takes the rightmost entry with 1 proxy, the one that proxy appended', () => {
		const result = buildForwardedHeaders(
			headers({ 'x-forwarded-for': '1.1.1.1, 203.0.113.50 ,198.51.100.7' }),
			1,
		)

		expect(result['x-forwarded-for']).toBe('198.51.100.7')
	})

	it('takes the entry that many places from the right with 2 or 3 proxies', () => {
		const header = headers({ 'x-forwarded-for': '9.9.9.9, 198.51.100.7, 203.0.113.50, 10.0.0.1' })

		expect(buildForwardedHeaders(header, 2)['x-forwarded-for']).toBe('203.0.113.50')
		expect(buildForwardedHeaders(header, 3)['x-forwarded-for']).toBe('198.51.100.7')
	})

	it('takes a single entry as it is with 1 proxy', () => {
		expect(
			buildForwardedHeaders(headers({ 'x-forwarded-for': '198.51.100.7' }), 1)['x-forwarded-for'],
		).toBe('198.51.100.7')
	})

	it('accepts an IPv6 address', () => {
		expect(
			buildForwardedHeaders(headers({ 'x-forwarded-for': '2001:db8::1' }), 1)['x-forwarded-for'],
		).toBe('2001:db8::1')
	})
})

describe('forwarding nothing', () => {
	it('forwards no address at all with 0 proxies, whatever a browser wrote', () => {
		for (const value of ['198.51.100.7', '1.1.1.1, 198.51.100.7', '2001:db8::1'])
			expect(buildForwardedHeaders(headers({ 'x-forwarded-for': value }), 0)).not.toHaveProperty(
				'x-forwarded-for',
			)
	})

	it('forwards no address when there is no header', () => {
		expect(buildForwardedHeaders(new Headers(), 1)).not.toHaveProperty('x-forwarded-for')
	})

	it.each([
		['fewer entries than proxies', '198.51.100.7', 2],
		['an empty header', '', 1],
		['an entry that is not an address', 'not-an-ip', 1],
		['an address with a port', '198.51.100.7:443', 1],
		['an empty entry in that place', '198.51.100.7, ', 1],
		['an address with a space inside', '198.51.100. 7', 1],
		['a list squeezed into one entry', '1.1.1.1 2.2.2.2', 1],
	])('forwards no address for %s', (_label, value, hops) => {
		vi.spyOn(console, 'warn').mockImplementation(() => undefined)

		expect(buildForwardedHeaders(headers({ 'x-forwarded-for': value }), hops)).not.toHaveProperty(
			'x-forwarded-for',
		)
	})

	it('never forwards the left side of the header, which is the part a browser writes', () => {
		const result = buildForwardedHeaders(headers({ 'x-forwarded-for': '6.6.6.6, 198.51.100.7' }), 1)

		expect(JSON.stringify(result)).not.toContain('6.6.6.6')
	})
})

describe('the short header warning', () => {
	it('warns once, without printing the header, when it has fewer entries than the proxy count', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

		buildForwardedHeaders(headers({ 'x-forwarded-for': '198.51.100.7' }), 2)
		buildForwardedHeaders(headers({ 'x-forwarded-for': '198.51.100.8' }), 2)

		expect(warn).toHaveBeenCalledTimes(1)
		expect(String(warn.mock.calls[0]?.[0])).toContain('TRUSTED_PROXY_HOPS')
		expect(JSON.stringify(warn.mock.calls)).not.toContain('198.51.100')
	})

	it('does not warn when the header is long enough, or when there is none', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

		buildForwardedHeaders(headers({ 'x-forwarded-for': '1.1.1.1, 198.51.100.7' }), 2)
		buildForwardedHeaders(new Headers(), 2)
		buildForwardedHeaders(headers({ 'x-forwarded-for': '198.51.100.7' }), 0)

		expect(warn).not.toHaveBeenCalled()
	})
})

describe('the proxy count setting', () => {
	afterEach(() => vi.unstubAllEnvs())

	it('is read from TRUSTED_PROXY_HOPS when no count is passed', () => {
		const header = headers({ 'x-forwarded-for': '1.1.1.1, 198.51.100.7' })

		vi.stubEnv('TRUSTED_PROXY_HOPS', '1')
		expect(buildForwardedHeaders(header)['x-forwarded-for']).toBe('198.51.100.7')

		vi.stubEnv('TRUSTED_PROXY_HOPS', '2')
		expect(buildForwardedHeaders(header)['x-forwarded-for']).toBe('1.1.1.1')
	})

	it('forwards nothing when it is unset or unreadable: the safe answer', () => {
		const header = headers({ 'x-forwarded-for': '198.51.100.7' })

		vi.stubEnv('TRUSTED_PROXY_HOPS', '')
		expect(buildForwardedHeaders(header)).not.toHaveProperty('x-forwarded-for')

		vi.stubEnv('TRUSTED_PROXY_HOPS', 'abc')
		expect(buildForwardedHeaders(header)).not.toHaveProperty('x-forwarded-for')
	})
})

describe('the other headers', () => {
	it('sends a fresh request id each time, in the form the backend accepts', () => {
		const first = buildForwardedHeaders(new Headers(), 0)['x-request-id']
		const second = buildForwardedHeaders(new Headers(), 0)['x-request-id']

		expect(first).toMatch(/^[A-Za-z0-9_-]{8,64}$/)
		expect(first).not.toBe(second)
	})

	it('passes the user agent on as x-client-user-agent, and sends none when there is none', () => {
		expect(
			buildForwardedHeaders(headers({ 'user-agent': 'Browser/9.0' }), 0)['x-client-user-agent'],
		).toBe('Browser/9.0')
		expect(buildForwardedHeaders(new Headers(), 0)).not.toHaveProperty('x-client-user-agent')
	})

	it('never copies an incoming x-request-id or any other header', () => {
		const result = buildForwardedHeaders(
			headers({
				'x-request-id': 'incoming-id-1234',
				cookie: 'pp_refresh=secret',
				authorization: 'x',
				'x-api-key': 'k',
			}),
			1,
		)

		expect(result['x-request-id']).not.toBe('incoming-id-1234')
		expect(Object.keys(result).sort()).toEqual(['x-request-id'])
	})
})
