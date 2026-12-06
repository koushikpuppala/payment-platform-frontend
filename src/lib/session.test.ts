// covers: spec 0005 AC-17 (HttpOnly, SameSite Lax, Max-Age from the backend, Secure in production)
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { clearSessionCookies, readSessionCookies, setSessionCookies } from './session'

const store = vi.hoisted(() => ({ set: vi.fn(), get: vi.fn() }))

vi.mock('next/headers', () => ({ cookies: async () => store }))

beforeEach(() => {
	store.set.mockReset()
	store.get.mockReset()
})
afterEach(() => vi.unstubAllEnvs())

const tokens = {
	accessToken: 'access-1',
	accessTokenExpiresIn: 900,
	refreshToken: 'refresh-1',
	refreshTokenExpiresIn: 604_800,
}

it('sets both cookies, each with the Max-Age the backend counted', async () => {
	await setSessionCookies(tokens)

	expect(store.set).toHaveBeenCalledWith(
		'pp_access',
		'access-1',
		expect.objectContaining({ maxAge: 900, httpOnly: true }),
	)
	expect(store.set).toHaveBeenCalledWith(
		'pp_refresh',
		'refresh-1',
		expect.objectContaining({ maxAge: 604_800, httpOnly: true }),
	)
})

it('marks the cookies Secure in production, and not otherwise', async () => {
	vi.stubEnv('NODE_ENV', 'production')
	await setSessionCookies(tokens)

	for (const call of store.set.mock.calls) expect(call[2]).toMatchObject({ secure: true })

	store.set.mockReset()
	vi.stubEnv('NODE_ENV', 'development')
	await setSessionCookies(tokens)

	for (const call of store.set.mock.calls) expect(call[2]).toMatchObject({ secure: false })
})

it('leaves the refresh cookie alone when the backend sends none (the grace answer)', async () => {
	await setSessionCookies({ ...tokens, refreshToken: null })

	expect(store.set).toHaveBeenCalledTimes(1)
	expect(store.set).toHaveBeenCalledWith('pp_access', 'access-1', expect.anything())
})

it('clears both cookies with an empty value and Max-Age 0, using the same flags', async () => {
	await clearSessionCookies()

	for (const name of ['pp_access', 'pp_refresh'])
		expect(store.set).toHaveBeenCalledWith(
			name,
			'',
			expect.objectContaining({ maxAge: 0, httpOnly: true, sameSite: 'lax', path: '/' }),
		)
})

it('reads the two cookie values, or undefined for a missing one', async () => {
	store.get.mockImplementation((name: string) =>
		name === 'pp_access' ? { value: 'a' } : undefined,
	)

	expect(await readSessionCookies()).toEqual({ access: 'a', refresh: undefined })
})
