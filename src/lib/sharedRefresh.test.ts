// covers: spec 0005 AC-18 (one refresh at a time per token; a repeat never receives a new refresh token)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RefreshOutcome } from 'types/auth'
import { clearSharedRefreshes, sharedRefresh } from './sharedRefresh'

const TOKENS = {
	accessToken: 'access-1',
	accessTokenExpiresIn: 900,
	refreshToken: 'refresh-2',
	refreshTokenExpiresIn: 604_800,
}
const success: RefreshOutcome = { ok: true, result: { tokens: TOKENS }, message: 'ok' }
const failure = (
	code:
		| 'INVALID_REFRESH_TOKEN'
		| 'ACCOUNT_SUSPENDED'
		| 'NETWORK_ERROR'
		| 'RATE_LIMITED'
		| 'INTERNAL_ERROR',
): RefreshOutcome => ({ ok: false, code, message: 'no' })

const refreshTokenOf = (outcome: RefreshOutcome) =>
	outcome.ok ? outcome.result.tokens.refreshToken : 'failed'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
	clearSharedRefreshes()
	vi.useRealTimers()
})

describe('who gets the new refresh token', () => {
	it('gives the full answer to the caller that started the call and none to a repeat in flight', async () => {
		let finish: (outcome: RefreshOutcome) => void = () => undefined
		const run = vi.fn(() => new Promise<RefreshOutcome>(resolve => (finish = resolve)))

		const first = sharedRefresh('old', run)
		const second = sharedRefresh('old', run)
		const third = sharedRefresh('old', run)

		finish(success)

		const [a, b, c] = await Promise.all([first, second, third])

		expect(run).toHaveBeenCalledTimes(1)
		expect([a.isStarter, b.isStarter, c.isStarter]).toEqual([true, false, false])
		expect(refreshTokenOf(a.outcome)).toBe('refresh-2')
		expect(refreshTokenOf(b.outcome)).toBeNull()
		expect(refreshTokenOf(c.outcome)).toBeNull()
	})

	it('gives a repeat the same access token and lifetimes, and only the refresh token taken out', async () => {
		await sharedRefresh('old', async () => success)

		const repeat = await sharedRefresh('old', async () => success)

		expect(repeat.outcome).toEqual({
			ok: true,
			message: 'ok',
			result: { tokens: { ...TOKENS, refreshToken: null } },
		})
	})

	it('does not change the stored result for the starter when a repeat is answered', async () => {
		const starter = await sharedRefresh('old', async () => success)

		await sharedRefresh('old', async () => success)

		expect(refreshTokenOf(starter.outcome)).toBe('refresh-2')
		expect(TOKENS.refreshToken).toBe('refresh-2')
	})

	it('answers a repeat after the call finished, within the window, without calling the backend again', async () => {
		const run = vi.fn(async () => success)

		await sharedRefresh('old', run)
		vi.advanceTimersByTime(9_999)

		const repeat = await sharedRefresh('old', run)

		expect(run).toHaveBeenCalledTimes(1)
		expect(repeat.isStarter).toBe(false)
		expect(refreshTokenOf(repeat.outcome)).toBeNull()
	})
})

describe('the window', () => {
	it('is 10 seconds from when the call settles, and then the old token starts a new call', async () => {
		const run = vi.fn(async () => success)

		await sharedRefresh('old', run)
		vi.advanceTimersByTime(10_001)

		const next = await sharedRefresh('old', run)

		expect(run).toHaveBeenCalledTimes(2)
		expect(next.isStarter).toBe(true)
	})

	it('starts the window when the call settles, not when it starts: a slow call is not cut short', async () => {
		let finish: (outcome: RefreshOutcome) => void = () => undefined
		const run = vi.fn(() => new Promise<RefreshOutcome>(resolve => (finish = resolve)))
		const first = sharedRefresh('old', run)

		vi.advanceTimersByTime(4_000)
		finish(success)
		await first
		vi.advanceTimersByTime(9_000)

		const repeat = await sharedRefresh('old', run)

		expect(run).toHaveBeenCalledTimes(1)
		expect(repeat.isStarter).toBe(false)
	})

	it('does not start the timer for a call still in flight', async () => {
		const run = vi.fn(() => new Promise<RefreshOutcome>(() => undefined))

		void sharedRefresh('old', run)
		void sharedRefresh('old', run)

		expect(vi.getTimerCount()).toBe(0)
	})

	it('removes each entry on its own timer: no scan of the others, and an old timer never deletes a newer entry', async () => {
		const run = vi.fn(async () => success)

		await sharedRefresh('one', run)
		vi.advanceTimersByTime(6_000)
		await sharedRefresh('two', run)

		expect(vi.getTimerCount()).toBe(2)

		vi.advanceTimersByTime(4_001)

		// `one` is gone, `two` is still kept.
		expect((await sharedRefresh('one', run)).isStarter).toBe(true)
		expect((await sharedRefresh('two', run)).isStarter).toBe(false)
	})

	it('keeps answers per token: two different tokens refresh separately', async () => {
		const run = vi.fn(async () => success)

		const [one, two] = await Promise.all([sharedRefresh('one', run), sharedRefresh('two', run)])

		expect(run).toHaveBeenCalledTimes(2)
		expect([one.isStarter, two.isStarter]).toEqual([true, true])
	})
})

describe('failures', () => {
	it.each(['NETWORK_ERROR', 'RATE_LIMITED', 'INTERNAL_ERROR'] as const)(
		'deletes a %s failure at once, so the next request tries again',
		async code => {
			const run = vi.fn(async () => failure(code))

			await sharedRefresh('old', run)

			expect(vi.getTimerCount()).toBe(0)

			const next = await sharedRefresh('old', run)

			expect(run).toHaveBeenCalledTimes(2)
			expect(next.isStarter).toBe(true)
		},
	)

	it.each(['INVALID_REFRESH_TOKEN', 'ACCOUNT_SUSPENDED'] as const)(
		'keeps a %s answer for the window and gives repeats the same answer',
		async code => {
			const run = vi.fn(async () => failure(code))

			await sharedRefresh('old', run)

			const repeat = await sharedRefresh('old', run)

			expect(run).toHaveBeenCalledTimes(1)
			expect(repeat.outcome).toEqual(failure(code))
			expect(repeat.isStarter).toBe(false)
		},
	)

	it('forgets an entry whose call threw, and passes the failure on', async () => {
		const run = vi.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce(success)

		await expect(sharedRefresh('old', run)).rejects.toThrow('boom')
		await expect(sharedRefresh('old', run)).resolves.toMatchObject({ isStarter: true })
		expect(run).toHaveBeenCalledTimes(2)
	})
})

describe('the timer', () => {
	it('does not keep the process alive', async () => {
		const unref = vi.fn()
		const real = globalThis.setTimeout

		vi.stubGlobal('setTimeout', ((handler: () => void, ms: number) => {
			const timer = real(handler, ms)

			return Object.assign(timer, { unref })
		}) as unknown as typeof setTimeout)

		try {
			await sharedRefresh('old', async () => success)

			expect(unref).toHaveBeenCalledTimes(1)
		} finally {
			vi.unstubAllGlobals()
		}
	})
})
