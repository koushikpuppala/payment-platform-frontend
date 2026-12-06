// covers: spec 0005 AC-18 (the proxy reads exp by decoding, without verifying; unreadable means missing)
import { describe, expect, it } from 'vitest'
import { readTokenExpiry } from './tokenExpiry'

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
const token = (claims: object) =>
	`${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}.signature`

describe('readTokenExpiry', () => {
	it('reads exp from the payload', () => {
		expect(readTokenExpiry(token({ sub: 'u', sid: 's', iat: 1000, exp: 1900 }))).toBe(1900)
	})

	it('does not check the signature: a token with a made up signature still decodes', () => {
		expect(readTokenExpiry(`${encode({})}.${encode({ exp: 5 })}.not-a-signature`)).toBe(5)
	})

	it.each([
		['undefined', undefined],
		['an empty string', ''],
		['a string with no dots', 'abc'],
		['a payload that is not base64', 'a.***.c'],
		['a payload that is not JSON', `a.${Buffer.from('nope').toString('base64url')}.c`],
		['a payload that is not an object', `a.${encode([1, 2])}.c`],
		['a payload with no exp', token({ sub: 'u' })],
		['an exp that is a string', token({ exp: '1900' })],
		[
			'an exp that is not a finite number',
			`a.${Buffer.from('{"exp":1e999}').toString('base64url')}.c`,
		],
		['an exp that is null', token({ exp: null })],
	])('is null for %s', (_label, value) => {
		expect(readTokenExpiry(value)).toBeNull()
	})
})
