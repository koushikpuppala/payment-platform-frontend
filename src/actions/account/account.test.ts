// covers: spec 0007 child 0002 AC-4, AC-5, AC-6, AC-7, AC-11
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { changePassword } from './changePassword'
import { forgotPassword } from './forgotPassword'
import { resetPassword } from './resetPassword'
import { signOutEverywhere } from './signOutEverywhere'
import { verifyEmail } from './verifyEmail'

const cookies = vi.hoisted(() => ({ clear: vi.fn() }))
const incoming = vi.hoisted(() => ({ referer: '' }))

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(incoming.referer ? { referer: incoming.referer } : {}),
}))
vi.mock('next/navigation', () => ({
	redirect: (to: string) => {
		throw new Error(`REDIRECT:${to}`)
	},
}))
vi.mock('lib/session', async importOriginal => ({
	...(await importOriginal<object>()),
	clearSessionCookies: cookies.clear,
}))

const form = (values: Record<string, string>) => {
	const data = new FormData()

	for (const [name, value] of Object.entries(values)) data.set(name, value)

	return data
}
const ok = () =>
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: null })))
const refuse = (code: string, status: number) =>
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ code, message: 'raw' }, { status })),
	)
const sent = async () => {
	const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

	return {
		path: new URL(request.url).pathname,
		body: await request
			.clone()
			.json()
			.catch(() => null),
	}
}
const LONG = 'a long enough password 1'

beforeEach(() => {
	cookies.clear.mockReset()
	incoming.referer = ''
})
afterEach(() => vi.unstubAllGlobals())

it('forgot password sends the email and says done, and refuses a malformed address without calling', async () => {
	ok()
	expect(await forgotPassword({}, form({ email: 'a@example.com' }))).toEqual({ done: true })
	expect((await sent()).path).toBe('/api/v1/auth/forgot-password')

	vi.stubGlobal('fetch', vi.fn())
	expect((await forgotPassword({}, form({ email: 'nope' }))).fieldErrors?.email).toBeTruthy()
	expect(fetch).not.toHaveBeenCalled()
})

it('reset password sends the token and the password only, and checks the repeat', async () => {
	ok()
	expect(
		await resetPassword({}, form({ token: 't0k', password: LONG, confirmPassword: LONG })),
	).toEqual({ done: true })
	expect((await sent()).body).toEqual({ token: 't0k', password: LONG })

	vi.stubGlobal('fetch', vi.fn())

	const mismatch = await resetPassword(
		{},
		form({ token: 't0k', password: LONG, confirmPassword: 'x' }),
	)

	expect(mismatch.fieldErrors?.confirmPassword).toBeTruthy()
	expect(fetch).not.toHaveBeenCalled()
})

it('reset password shows a plain message for a bad link, never the token or the raw text', async () => {
	refuse('TOKEN_INVALID', 400)

	const state = await resetPassword(
		{},
		form({ token: 'secret-token', password: LONG, confirmPassword: LONG }),
	)

	expect(state.error?.code).toBe('TOKEN_INVALID')
	expect(JSON.stringify(state)).not.toContain('secret-token')
	expect(state.error?.message).not.toBe('raw')
})

it('verify email only calls the backend when the form is posted, with the token', async () => {
	ok()
	expect(await verifyEmail({}, form({ token: 'abc' }))).toEqual({ done: true })
	expect((await sent()).body).toEqual({ token: 'abc' })
	expect((await verifyEmail({}, form({ token: '' }))).error?.code).toBe('TOKEN_INVALID')
})

it('change password puts a wrong current password under its own field', async () => {
	refuse('CURRENT_PASSWORD_WRONG', 422)

	const state = await changePassword(
		{},
		form({ currentPassword: 'old', newPassword: LONG, confirmPassword: LONG }),
	)

	expect(state.fieldErrors?.currentPassword).toBeTruthy()
})

it('sign out everywhere clears the cookies and goes to sign in when the backend signed everything out', async () => {
	ok()

	await expect(signOutEverywhere({}, form({}))).rejects.toThrow('REDIRECT:/sign-in')
	expect(cookies.clear).toHaveBeenCalledTimes(1)
})

it('sign out everywhere keeps the person signed in and says so when the backend failed', async () => {
	refuse('INTERNAL_ERROR', 500)

	const state = await signOutEverywhere({}, form({}))

	expect(state.error?.message).toMatch(/could not sign out your other devices/i)
	expect(cookies.clear).not.toHaveBeenCalled()
})

it('reset password reads the token from the page it was posted from when the field is empty', async () => {
	ok()
	incoming.referer = 'https://shop.test/reset-password?token=from-url'

	expect(
		await resetPassword({}, form({ token: '', password: LONG, confirmPassword: LONG })),
	).toEqual({ done: true })
	expect((await sent()).body).toEqual({ token: 'from-url', password: LONG })
})

it('reset password with no token anywhere shows the bad link message and the way to ask again', async () => {
	vi.stubGlobal('fetch', vi.fn())

	const state = await resetPassword({}, form({ token: '', password: LONG, confirmPassword: LONG }))

	expect(state.error?.code).toBe('TOKEN_INVALID')
	expect(vi.mocked(fetch)).not.toHaveBeenCalled()
})

it('verify email reads the token from the page it was posted from when the field is empty', async () => {
	ok()
	incoming.referer = 'https://shop.test/verify-email?token=from-url'

	expect(await verifyEmail({}, form({ token: '' }))).toEqual({ done: true })
	expect((await sent()).body).toEqual({ token: 'from-url' })
})
