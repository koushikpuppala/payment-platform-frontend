// covers: spec 0005 AC-18 (backend down during a refresh keeps the cookies and shows the existing ErrorState)
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { SessionUnavailable } from './SessionUnavailable'

const router = vi.hoisted(() => ({ refresh: vi.fn() }))

vi.mock('next/navigation', () => ({ useRouter: () => router }))

it('says the person is still signed in and offers a retry that refreshes the page', async () => {
	render(<SessionUnavailable />)

	expect(screen.getByRole('alert').textContent).toContain('You are still signed in')

	await userEvent.click(screen.getByRole('button', { name: /Try again/ }))

	expect(router.refresh).toHaveBeenCalledTimes(1)
})

it('passes axe', async () => {
	render(<SessionUnavailable />)
	await expectNoAxeViolations()
})
