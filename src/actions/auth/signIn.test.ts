// covers: spec 0005 AC-3, AC-17, AC-19, AC-20 (sign in action: validates, sets cookies, never returns a token)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { signIn } from './signIn'

const mocks = vi.hoisted(() => ({
	// What happened, in order, so a test can check one thing came before another.
	order: [] as string[],
	// What the browser sent in the Referer header (the page the form was posted from).
	referer: null as string | null,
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
	headers: async () => new Headers(mocks.referer ? { referer: mocks.referer } : {}),
}))

const TOKENS = {
	accessToken: 'access-token-value',
	accessTokenExpiresIn: 900,
	refreshToken: 'refresh-token-value',
	refreshTokenExpiresIn: 604_800,
}

const answerLogin = (role = 'customer') =>
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(
			Response.json({
				message: 'Signed in successfully.',
				result: {
					user: { id: 'u1', email: 'asha@example.com', role, name: 'Asha' },
					tokens: TOKENS,
				},
			}),
		),
	)

const answerError = (code: string, status: number, message = 'backend words') =>
	vi.stubGlobal(
		'fetch',
		vi
			.fn()
			.mockResolvedValue(
				Response.json({ message, error: true, code, statusCode: status }, { status }),
			),
	)

const form = (fields: Record<string, string>) => {
	const data = new FormData()

	for (const [key, value] of Object.entries(fields)) data.set(key, value)

	return data
}

const submit = (fields: Record<string, string>) => signIn({}, form(fields))
const valid = { email: 'asha@example.com', password: 'correct horse battery' }

beforeEach(() => {
	mocks.order.length = 0
	mocks.referer = null
	mocks.setSessionCookies.mockReset().mockImplementation(async () => {
		mocks.order.push('set cookies')
	})
	mocks.endExistingSession.mockReset().mockImplementation(async () => {
		mocks.order.push('end earlier session')
	})
	mocks.redirect.mockClear()
})
afterEach(() => vi.unstubAllGlobals())

describe('signIn', () => {
	it('sets the cookies from the answer and sends a customer to the invoices', async () => {
		answerLogin('customer')

		await expect(submit(valid)).rejects.toThrow('NEXT_REDIRECT:/invoices')
		expect(mocks.setSessionCookies).toHaveBeenCalledWith(TOKENS)
	})

	// covers: spec 0005 AC-22
	it('ends an earlier session first and only then sets the new cookies', async () => {
		answerLogin('customer')

		await expect(submit(valid)).rejects.toThrow('NEXT_REDIRECT')

		expect(mocks.order).toEqual(['end earlier session', 'set cookies'])
	})

	it('leaves an earlier session alone when the sign in is refused, so a typo never signs anyone out', async () => {
		answerError('INVALID_CREDENTIALS', 401)

		await submit(valid)

		expect(mocks.endExistingSession).not.toHaveBeenCalled()
	})

	it.each([
		['staff', '/staff/payments'],
		['admin', '/admin'],
	])('sends a %s to %s', async (role, path) => {
		answerLogin(role)

		await expect(submit(valid)).rejects.toThrow(`NEXT_REDIRECT:${path}`)
	})

	it('goes to a safe next page instead of the landing page', async () => {
		answerLogin('customer')

		await expect(submit({ ...valid, next: '/invoices/42?page=2' })).rejects.toThrow(
			'NEXT_REDIRECT:/invoices/42?page=2',
		)
	})

	// covers: AC-20 (without JavaScript the fallback form has no hidden `next` field)
	it('without the hidden field, takes next from the page the form was posted from', async () => {
		answerLogin('customer')
		mocks.referer = 'http://localhost:3000/sign-in?next=%2Finvoices%2F42%3Fpage%3D2'

		await expect(submit(valid)).rejects.toThrow('NEXT_REDIRECT:/invoices/42?page=2')
	})

	it('prefers the hidden field to the referer when both are there', async () => {
		answerLogin('customer')
		mocks.referer = 'http://localhost:3000/sign-in?next=%2Fadmin'

		await expect(submit({ ...valid, next: '/payments' })).rejects.toThrow('NEXT_REDIRECT:/payments')
	})

	it.each(['//evil.test', '/\\evil.test', 'https://evil.test', 'javascript:alert(1)', '/sign-in'])(
		'ignores the hostile or unprotected referer next %s and uses the landing page',
		async next => {
			answerLogin('customer')
			mocks.referer = `http://localhost:3000/sign-in?next=${encodeURIComponent(next)}`

			await expect(submit(valid)).rejects.toThrow('NEXT_REDIRECT:/invoices')
		},
	)

	it.each(['//evil.test', '/\\evil.test', 'https://evil.test', 'javascript:alert(1)'])(
		'ignores the next value %s and uses the landing page',
		async next => {
			answerLogin('customer')

			await expect(submit({ ...valid, next })).rejects.toThrow('NEXT_REDIRECT:/invoices')
		},
	)

	it('posts the trimmed lowercase email and the password as typed', async () => {
		answerLogin()

		await expect(
			submit({ email: '  Asha@Example.COM ', password: '  keep spaces  ' }),
		).rejects.toThrow()

		const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

		expect(new URL(request.url).pathname).toBe('/api/v1/auth/login')
		expect(await request.json()).toEqual({ email: 'asha@example.com', password: '  keep spaces  ' })
	})

	it('answers a field error and calls nothing when the form is wrong', async () => {
		vi.stubGlobal('fetch', vi.fn())

		const state = await submit({ email: 'not-an-email', password: '' })

		expect(state.fieldErrors).toMatchObject({
			email: expect.any(String),
			password: expect.any(String),
		})
		expect(state.values).toEqual({ email: 'not-an-email' })
		expect(fetch).not.toHaveBeenCalled()
		expect(mocks.setSessionCookies).not.toHaveBeenCalled()
	})

	it.each([
		['INVALID_CREDENTIALS', 401, 'The email or password is not right.'],
		['ACCOUNT_SUSPENDED', 403, 'This account is suspended. Please contact support.'],
		['RATE_LIMITED', 429, 'Too many attempts. Please wait a few minutes and try again.'],
	])('shows one fixed message for %s', async (code, status, message) => {
		answerError(code, status)

		const state = await submit(valid)

		expect(state.error).toEqual({ code, message })
		expect(mocks.setSessionCookies).not.toHaveBeenCalled()
		expect(mocks.redirect).not.toHaveBeenCalled()
	})

	it('says the service is unreachable when the backend cannot be reached', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

		const state = await submit(valid)

		expect(state.error?.code).toBe('NETWORK_ERROR')
		expect(state.error?.message).toMatch(/not reachable/)
	})

	it('never puts the password or a token in what it returns, success or not', async () => {
		answerError('INVALID_CREDENTIALS', 401)

		const failed = JSON.stringify(await submit(valid))

		expect(failed).not.toContain(valid.password)

		answerLogin()
		await submit(valid).catch(() => undefined)

		expect(failed).not.toMatch(/token/i)
	})

	it('treats a field that is not text as empty', async () => {
		vi.stubGlobal('fetch', vi.fn())

		const data = new FormData()

		data.set('email', new File(['x'], 'x.txt'))

		const state = await signIn({}, data)

		expect(state.fieldErrors?.email).toBeDefined()
		expect(fetch).not.toHaveBeenCalled()
	})
})
