// covers: spec 0005 AC-19 (the `next` value is a redirect target and is checked)
import { describe, expect, it } from 'vitest'
import { safeNextPath } from './safeNextPath'

describe('safeNextPath', () => {
	it.each([
		'/invoices',
		'/invoices/123',
		'/invoices?page=2',
		'/payments',
		'/staff/payments',
		'/staff',
		'/admin',
		'/admin/gateways',
		'/invoices?sort=-createdAt&from=2026-12-01',
	])('honours %s', value => {
		expect(safeNextPath(value)).toBe(value)
	})

	it.each([
		['another site by two slashes', '//evil.test'],
		['two slashes in a protected path', '//invoices'],
		['a backslash trick', '/\\evil.test'],
		['a backslash later on', '/invoices\\evil'],
		['a full address', 'https://evil.test'],
		['a script', 'javascript:alert(1)'],
		['a data address', 'data:text/html,hi'],
		['a relative path', 'invoices'],
		['a double slash after the area', '/invoices//evil.test'],
		['an address inside the query', '/invoices?next=https://evil.test'],
		['a path that is not in a protected area', '/sign-in'],
		['the home page', '/'],
		['a look alike prefix', '/invoicesx'],
		['a look alike staff prefix', '/staffing'],
		['an unknown page', '/somewhere-else'],
		['an empty value', ''],
	])('refuses %s', (_label, value) => {
		expect(safeNextPath(value)).toBeNull()
	})

	it.each([
		['an encoded double slash', '/%2Fevil.test'],
		['an encoded backslash', '/invoices%5Cevil'],
		['an encoded slash pair in an area', '/invoices%2F%2Fevil.test'],
		['an encoded newline', '/invoices%0Aset-cookie:x'],
		['an encoded carriage return', '/invoices%0Dx'],
		['an encoded scheme', '%6Aavascript:alert(1)'],
		['a broken escape', '/invoices%E0%A4%A'],
	])('refuses %s after decoding', (_label, value) => {
		expect(safeNextPath(value)).toBeNull()
	})

	it('refuses a raw control character', () => {
		expect(safeNextPath('/invoices\u0000')).toBeNull()
		expect(safeNextPath('/invoices\n')).toBeNull()
		expect(safeNextPath('/invoices\u007f')).toBeNull()
	})

	it('refuses a missing value', () => {
		expect(safeNextPath(undefined)).toBeNull()
		expect(safeNextPath(null)).toBeNull()
	})
})
