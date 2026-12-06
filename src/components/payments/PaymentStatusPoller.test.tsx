// covers: spec 0006 child 0003 AC-10 (2 seconds for a minute, then 10 seconds, up to 10 minutes)
import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { PaymentStatusPoller } from './PaymentStatusPoller'

const router = vi.hoisted(() => ({ refresh: vi.fn() }))
const refresh = router.refresh

// One router object for every render, like the real hook: a new one each time would restart the timer.
vi.mock('next/navigation', () => ({ useRouter: () => router }))

beforeEach(() => {
	refresh.mockReset()
	vi.useFakeTimers()
})
afterEach(() => vi.useRealTimers())

const advance = (ms: number) =>
	act(async () => {
		await vi.advanceTimersByTimeAsync(ms)
	})

it('refreshes every 2 seconds in the first minute', async () => {
	render(<PaymentStatusPoller href='/payments/1' />)

	await advance(1_999)
	expect(refresh).not.toHaveBeenCalled()

	await advance(1)
	expect(refresh).toHaveBeenCalledTimes(1)

	await advance(58_000)
	expect(refresh).toHaveBeenCalledTimes(30)
})

it('slows to every 10 seconds after a minute, says so, and stops after 10 minutes', async () => {
	render(<PaymentStatusPoller href='/payments/1' />)

	await advance(60_000)
	expect(screen.queryByText(/Still processing/)).toBeTruthy()

	const afterMinute = refresh.mock.calls.length

	await advance(10_000)
	expect(refresh).toHaveBeenCalledTimes(afterMinute + 1)

	await advance(600_000)

	const atEnd = refresh.mock.calls.length

	await advance(60_000)
	expect(refresh).toHaveBeenCalledTimes(atEnd)
})

it('does not say it is slow in the first minute', async () => {
	render(<PaymentStatusPoller href='/payments/1' />)

	await advance(30_000)
	expect(screen.queryByText(/Still processing/)).toBeNull()
})

it('stops asking when it is removed, which is what a paid or failed status does', async () => {
	const { unmount } = render(<PaymentStatusPoller href='/payments/1' />)

	await advance(2_000)
	unmount()
	refresh.mockClear()
	await advance(30_000)

	expect(refresh).not.toHaveBeenCalled()
})

it('always offers a plain refresh link to the status page', () => {
	render(<PaymentStatusPoller href='/payments/1' />)

	expect(screen.getByRole('link', { name: 'Refresh status' }).getAttribute('href')).toBe(
		'/payments/1',
	)
})

it('has no accessibility violations', async () => {
	vi.useRealTimers()
	render(<PaymentStatusPoller href='/payments/1' />)
	await expectNoAxeViolations()
})

it('keeps the clock but skips the refresh while the tab is hidden', async () => {
	Object.defineProperty(document, 'hidden', { configurable: true, value: true })
	render(<PaymentStatusPoller href='/payments/1' />)

	await advance(6_000)
	expect(refresh).not.toHaveBeenCalled()

	Object.defineProperty(document, 'hidden', { configurable: true, value: false })
	await advance(2_000)
	expect(refresh).toHaveBeenCalledTimes(1)
})
