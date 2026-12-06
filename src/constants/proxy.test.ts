// covers: spec 0005 AC-23 (the proxy count is a whole number, read in one place, and 0 is the safe answer)
import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseTrustedProxyHops, trustedProxyHops } from './proxy'

afterEach(() => vi.unstubAllEnvs())

describe('parseTrustedProxyHops', () => {
	it.each([
		['0', 0],
		['1', 1],
		['2', 2],
		['10', 10],
		['007', 7],
	])('reads %j as %i', (raw, expected) => {
		expect(parseTrustedProxyHops(raw)).toBe(expected)
	})

	it.each([
		undefined,
		'',
		' ',
		'abc',
		'-1',
		'+1',
		'1.5',
		'1e2',
		'0x1',
		' 2',
		'2 ',
		'1,2',
		'one',
		'99999999999999999999',
	])('refuses %j', raw => {
		expect(parseTrustedProxyHops(raw)).toBeNull()
	})
})

describe('trustedProxyHops', () => {
	it('reads the setting each time it is asked', () => {
		vi.stubEnv('TRUSTED_PROXY_HOPS', '2')
		expect(trustedProxyHops()).toBe(2)

		vi.stubEnv('TRUSTED_PROXY_HOPS', '0')
		expect(trustedProxyHops()).toBe(0)
	})

	it('answers 0 when it is unset or unreadable, so no address a browser could write is believed', () => {
		vi.stubEnv('TRUSTED_PROXY_HOPS', '')
		expect(trustedProxyHops()).toBe(0)

		vi.stubEnv('TRUSTED_PROXY_HOPS', 'nope')
		expect(trustedProxyHops()).toBe(0)
	})
})
