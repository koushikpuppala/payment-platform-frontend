// covers: spec 0005 AC-1, AC-17, AC-20, AC-22 (register action: validates, no role, ends the old session, no token returned)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { register } from './register'

const mocks = vi.hoisted(() => ({
	order: [] as string[],
	setSessionCookies: vi.fn(),
	endExistingSession: vi.fn(),
	redirect: vi.fn((path: string) => {
		throw new Error(`NEXT_REDIRECT:${path}`)
	}),
}))

vi.mock('lib/session', () => ({ setSessionCookies: mocks.setSessionCookies }))
vi.mock('actions/auth/endExistingSession', () => ({ endExistingSession: mocks.endExistingSession }))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))
vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))

const TOKENS = {
	accessToken: 'access-token-value',
	accessTokenExpiresIn: 900,
	refreshToken: 'refresh-token-value',
	refreshTokenExpiresIn: 604_800,
}

const answerCreated = () =>
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(
			Response.json(
				{
					message: 'Registered successfully.',
					result: {
						user: { id: 'u1', email: 'asha@example.com', role: 'customer', name: 'Asha' },
						tokens: TOKENS,
					},
				},
				{ status: 201 },
			),
		),
	)

const answerError = (code: string, status: number, extra: object = {}) =>
	vi.stubGlobal(
		'fetch',
		vi
			.fn()
			.mockResolvedValue(
				Response.json(
					{ message: 'backend words', error: true, code, statusCode: status, ...extra },
					{ status },
				),
			),
	)

const form = (fields: Record<string, string>) => {
	const data = new FormData()

	for (const [key, value] of Object.entries(fields)) data.set(key, value)

	return data
}

const valid = { name: 'Asha', email: 'asha@example.com', password: 'correct horse battery' }
const submit = (fields: Record<string, string>) => register({}, form(fields))

beforeEach(() => {
	mocks.order.length = 0
	mocks.setSessionCookies.mockReset().mockImplementation(async () => {
		mocks.order.push('set cookies')
	})
	mocks.endExistingSession.mockReset().mockImplementation(async () => {
		mocks.order.push('end earlier session')
	})
	mocks.redirect.mockClear()
})
afterEach(() => vi.unstubAllGlobals())

describe('register', () => {
	it('posts the trimmed fields with no role, sets the cookies and sends the new customer to their invoices', async () => {
		answerCreated()

		await expect(
			submit({ name: '  Asha ', email: ' Asha@Example.COM ', password: '  keep spaces  1' }),
		).rejects.toThrow('NEXT_REDIRECT:/invoices')

		const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

		expect(new URL(request.url).pathname).toBe('/api/v1/auth/register')
		expect(await request.json()).toEqual({
			name: 'Asha',
			email: 'asha@example.com',
			password: '  keep spaces  1',
		})
		expect(mocks.setSessionCookies).toHaveBeenCalledWith(TOKENS)
	})

	it('never sends a role, even when the form is posted with one', async () => {
		answerCreated()

		await expect(submit({ ...valid, role: 'admin' })).rejects.toThrow('NEXT_REDIRECT')

		const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

		expect(Object.keys(await request.json()).sort()).toEqual(['email', 'name', 'password'])
	})

	// covers: AC-22
	it('ends an earlier session first and only then sets the new cookies', async () => {
		answerCreated()

		await expect(submit(valid)).rejects.toThrow('NEXT_REDIRECT')

		expect(mocks.order).toEqual(['end earlier session', 'set cookies'])
	})

	it('answers a field message for each field, and calls nothing, when the form is wrong', async () => {
		vi.stubGlobal('fetch', vi.fn())

		const state = await submit({ name: '', email: 'nope', password: 'short' })

		expect(state.fieldErrors).toMatchObject({
			name: expect.any(String),
			email: expect.any(String),
			password: expect.any(String),
		})
		expect(state.values).toEqual({ name: '', email: 'nope' })
		expect(fetch).not.toHaveBeenCalled()
		expect(mocks.endExistingSession).not.toHaveBeenCalled()
	})

	it('shows one fixed message for a taken email, keeps the name and email, and signs nobody out', async () => {
		answerError('EMAIL_TAKEN', 409)

		const state = await submit(valid)

		expect(state.error).toEqual({
			code: 'EMAIL_TAKEN',
			message: 'An account with this email already exists. Try signing in instead.',
		})
		expect(state.values).toEqual({ name: 'Asha', email: 'asha@example.com' })
		expect(mocks.endExistingSession).not.toHaveBeenCalled()
		expect(mocks.setSessionCookies).not.toHaveBeenCalled()
	})

	it('places the backend field messages under their fields when it refuses the input', async () => {
		answerError('VALIDATION_FAILED', 400, {
			errors: [{ field: 'email', message: 'email must be an email' }],
		})

		const state = await submit(valid)

		expect(state.fieldErrors).toEqual({ email: 'email must be an email' })
		expect(state.error?.code).toBe('VALIDATION_FAILED')
	})

	it.each([
		['RATE_LIMITED', 429, 'Too many attempts. Please wait a few minutes and try again.'],
		['SOMETHING_NEW', 418, 'backend words'],
	])(
		'shows the right message for %s, and a sensible one for a code it does not know',
		async (code, status, message) => {
			answerError(code, status)

			expect((await submit(valid)).error).toEqual({ code, message })
		},
	)

	it('says the service is unreachable when the backend cannot be reached', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

		const state = await submit(valid)

		expect(state.error?.code).toBe('NETWORK_ERROR')
		expect(state.error?.message).toMatch(/not reachable/)
	})

	it('never puts the password or a token in what it returns', async () => {
		answerError('EMAIL_TAKEN', 409)

		const text = JSON.stringify(await submit(valid))

		expect(text).not.toContain(valid.password)
		expect(text).not.toMatch(/token/i)
	})
})
