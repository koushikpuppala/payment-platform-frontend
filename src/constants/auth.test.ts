// covers: spec 0005 AC-17, AC-18, AC-1, AC-4, AC-14 (the fixed numbers and names the spec writes down)
import { describe, expect, it } from 'vitest'
import {
	ACCESS_COOKIE,
	AUTH_UNAVAILABLE_HEADER,
	CLIENT_USER_AGENT_HEADER,
	EARLY_REFRESH_SECONDS,
	EMAIL_MAX_LENGTH,
	FORWARDED_FOR_HEADER,
	NAME_MAX_LENGTH,
	PASSWORD_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	PATHNAME_HEADER,
	REFRESH_COOKIE,
	REFRESH_GRACE_SECONDS,
	REQUEST_ID_HEADER,
	ROLE_LABELS,
	SIGN_IN_PASSWORD_MIN_LENGTH,
} from './auth'

describe('session cookies and timing', () => {
	it('names the two cookies pp_access and pp_refresh, which are two different cookies', () => {
		expect(ACCESS_COOKIE).toBe('pp_access')
		expect(REFRESH_COOKIE).toBe('pp_refresh')
		expect(ACCESS_COOKIE).not.toBe(REFRESH_COOKIE)
	})

	it('renews the access token when less than a minute is left', () => {
		expect(EARLY_REFRESH_SECONDS).toBe(60)
	})

	it('keeps a refresh answer for the backend grace window of 10 seconds', () => {
		expect(REFRESH_GRACE_SECONDS).toBe(10)
	})
})

describe('field limits the backend also enforces', () => {
	it('allows a name of 1 to 100 characters and an email of at most 254', () => {
		expect(NAME_MAX_LENGTH).toBe(100)
		expect(EMAIL_MAX_LENGTH).toBe(254)
	})

	it('asks 12 to 128 characters at register, and 1 to 128 at sign in', () => {
		expect(PASSWORD_MIN_LENGTH).toBe(12)
		expect(PASSWORD_MAX_LENGTH).toBe(128)
		expect(SIGN_IN_PASSWORD_MIN_LENGTH).toBe(1)
		expect(SIGN_IN_PASSWORD_MIN_LENGTH).toBeLessThan(PASSWORD_MIN_LENGTH)
	})
})

describe('headers', () => {
	it('uses lower case header names, the form the request headers API gives', () => {
		for (const name of [
			PATHNAME_HEADER,
			AUTH_UNAVAILABLE_HEADER,
			FORWARDED_FOR_HEADER,
			CLIENT_USER_AGENT_HEADER,
			REQUEST_ID_HEADER,
		])
			expect(name).toBe(name.toLowerCase())
	})

	it('uses the names the backend reads for the forwarded address, user agent and request id', () => {
		expect(FORWARDED_FOR_HEADER).toBe('x-forwarded-for')
		expect(CLIENT_USER_AGENT_HEADER).toBe('x-client-user-agent')
		expect(REQUEST_ID_HEADER).toBe('x-request-id')
	})

	it('keeps the two headers only proxy.ts may set apart from every forwarded one', () => {
		const forwarded = [FORWARDED_FOR_HEADER, CLIENT_USER_AGENT_HEADER, REQUEST_ID_HEADER]

		expect(forwarded).not.toContain(PATHNAME_HEADER)
		expect(forwarded).not.toContain(AUTH_UNAVAILABLE_HEADER)
	})
})

describe('ROLE_LABELS', () => {
	it('names the three roles for people', () => {
		expect(ROLE_LABELS).toEqual({ customer: 'Customer', staff: 'Staff', admin: 'Administrator' })
	})
})
