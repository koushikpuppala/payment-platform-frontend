// covers: spec 0005 AC-19, AC-20 (the sign in form works without JavaScript and still honours `next`)
import { describe, expect, it } from 'vitest'
import { nextFromReferer } from './nextFromReferer'

describe('nextFromReferer', () => {
	it('reads next from the page the form was posted from', () => {
		expect(nextFromReferer('http://localhost:3000/sign-in?next=%2Finvoices%2F9%3Ftab%3Dopen')).toBe(
			'/invoices/9?tab=open',
		)
	})

	it('gives the raw candidate: the caller checks it, so a hostile value comes through for safeNextPath to refuse', () => {
		expect(nextFromReferer('http://localhost:3000/sign-in?next=%2F%2Fevil.test')).toBe(
			'//evil.test',
		)
	})

	it.each([
		['no referer', null],
		['an empty referer', ''],
		['a referer with no next', 'http://localhost:3000/sign-in'],
		['text that is not an address', 'not a url'],
	])('is null for %s', (_label, value) => {
		expect(nextFromReferer(value)).toBeNull()
	})
})
