// covers: spec 0007 child 0003 AC-7, spec 0005 AC-19
import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import StaffPaymentsPage from './page'

const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), listPayments: vi.fn() }))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/staffPayments/listPayments', () => ({ listPayments: mocks.listPayments }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }),
	usePathname: () => '/staff/payments',
	useSearchParams: () => new URLSearchParams(),
}))

const props = { searchParams: Promise.resolve({}) } as Parameters<typeof StaffPaymentsPage>[0]

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue({ id: 'u', role: 'staff' })
	mocks.listPayments.mockReset()
})

it('checks for staff first and draws one heading', async () => {
	const element = (await StaffPaymentsPage(props)) as { props: { children: unknown[] } }

	render(element.props.children[0] as ReactElement)

	expect(mocks.requireUser).toHaveBeenCalledWith({ roles: ['staff'] })
	expect(screen.getByRole('heading', { level: 1, name: 'Payments' })).toBeTruthy()
})

it('shows the retry state and loads nothing when the session cannot be read', async () => {
	mocks.requireUser.mockResolvedValue(null)
	render(await StaffPaymentsPage(props))

	expect(screen.getByRole('alert').textContent).toContain('You are still signed in')
	expect(mocks.listPayments).not.toHaveBeenCalled()
})
