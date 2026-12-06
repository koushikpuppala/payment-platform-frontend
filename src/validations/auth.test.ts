// covers: spec 0005 AC-1, AC-4, AC-20 (the form checks match the backend)
import { describe, expect, it } from 'vitest'
import { registerSchema, signInSchema } from './auth'

const parse = (value: unknown) => signInSchema.safeParse(value)

describe('signInSchema', () => {
	it('trims and lowercases the email, and keeps the password exactly as typed', () => {
		const result = parse({ email: '  Asha@Example.COM ', password: '  spaces stay  ' })

		expect(result.success && result.data).toEqual({
			email: 'asha@example.com',
			password: '  spaces stay  ',
		})
	})

	it.each([
		['an empty email', { email: '   ', password: 'x' }, 'email'],
		['an email that is not an address', { email: 'nope', password: 'x' }, 'email'],
		[
			'an email over 254 characters',
			{ email: `${'a'.repeat(250)}@example.com`, password: 'x' },
			'email',
		],
		['an empty password', { email: 'a@example.com', password: '' }, 'password'],
		[
			'a password of 129 characters',
			{ email: 'a@example.com', password: 'a'.repeat(129) },
			'password',
		],
	])('refuses %s', (_label, value, field) => {
		const result = parse(value)

		expect(result.success).toBe(false)
		expect(!result.success && result.error.issues.map(issue => issue.path[0])).toContain(field)
	})

	it('accepts a short password at sign in: the 12 character minimum is a register rule only', () => {
		expect(parse({ email: 'a@example.com', password: 'short' }).success).toBe(true)
		expect(parse({ email: 'a@example.com', password: 'a' }).success).toBe(true)
		expect(parse({ email: 'a@example.com', password: 'a'.repeat(128) }).success).toBe(true)
	})

	it('counts a password in code points, so 128 emoji pass and 129 do not', () => {
		expect(parse({ email: 'a@example.com', password: '😀'.repeat(128) }).success).toBe(true)
		expect(parse({ email: 'a@example.com', password: '😀'.repeat(129) }).success).toBe(false)
	})

	it('refuses values that are not text', () => {
		expect(parse({ email: null, password: 'x' }).success).toBe(false)
		expect(parse({ email: 'a@example.com', password: 123 }).success).toBe(false)
	})
})

describe('registerSchema', () => {
	const valid = { name: '  Asha Rao ', email: ' Asha@Example.com ', password: 'a password of 12+' }
	const parse = (value: unknown) => registerSchema.safeParse(value)

	it('trims the name, trims and lowercases the email, and keeps the password as typed', () => {
		const result = parse({ ...valid, password: '  twelve spaces  ' })

		expect(result.success && result.data).toEqual({
			name: 'Asha Rao',
			email: 'asha@example.com',
			password: '  twelve spaces  ',
		})
	})

	it.each([
		['an empty name', { name: '   ' }, 'name'],
		['a name of 101 characters', { name: 'n'.repeat(101) }, 'name'],
		['a bad email', { email: 'nope' }, 'email'],
		['a password of 11 characters', { password: 'a'.repeat(11) }, 'password'],
		['a password of 129 characters', { password: 'a'.repeat(129) }, 'password'],
	])('refuses %s', (_label, change, field) => {
		const result = parse({ ...valid, ...change })

		expect(result.success).toBe(false)
		expect(!result.success && result.error.issues.map(issue => issue.path[0])).toContain(field)
	})

	it.each([
		['exactly 12 characters', 'a'.repeat(12)],
		['exactly 128 characters', 'a'.repeat(128)],
		['12 spaces, since there are no composition rules', ' '.repeat(12)],
		['12 emoji, which are 24 UTF-16 units but 12 characters', '😀'.repeat(12)],
	])('accepts a password of %s', (_label, password) => {
		expect(parse({ ...valid, password }).success).toBe(true)
	})

	it('refuses six emoji: 12 UTF-16 units, but only 6 characters', () => {
		expect(parse({ ...valid, password: '😀'.repeat(6) }).success).toBe(false)
	})

	it('does not carry a role or any other field through', () => {
		const result = parse({ ...valid, role: 'admin' })

		expect(result.success && Object.keys(result.data).sort()).toEqual(['email', 'name', 'password'])
	})
})
