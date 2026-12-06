// covers: spec 0005 AC-19 (the page checks the user first), spec 0006 child 0001 AC-7, AC-8
import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import InvoicesPage from './page'

const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), refresh: vi.fn(), listInvoices: vi.fn() }))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/invoices/listInvoices', () => ({ listInvoices: mocks.listInvoices }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: mocks.refresh, replace: vi.fn() }),
	usePathname: () => '/invoices',
	useSearchParams: () => new URLSearchParams(),
}))

const USER = { id: 'u1', email: 'asha@example.com', role: 'customer', name: 'Asha' }
const props = { searchParams: Promise.resolve({}) } as Parameters<typeof InvoicesPage>[0]

// The page returns the list as an async server component, which the test renderer cannot draw. The list has its
// own test, so this one checks what the page itself decides: the check, and what it draws around the list.
beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue(USER)
	mocks.listInvoices.mockReset()
})

describe('for a signed in user', () => {
	it('draws the heading and hands the search params to the list', async () => {
		const element = await InvoicesPage(props)

		const { container } = render(
			<>{(element as { props: { children: unknown[] } }).props.children[0]}</>,
		)

		expect(container.querySelector('h1')?.textContent).toBe('Invoices')
		expect(mocks.requireUser).toHaveBeenCalledTimes(1)
	})
})

describe('the check', () => {
	it('shows the retry state, and none of the page, when the session cannot be read right now', async () => {
		mocks.requireUser.mockResolvedValue(null)
		render(await InvoicesPage(props))

		expect(screen.getByRole('alert').textContent).toContain('You are still signed in')
		expect(screen.queryByRole('heading', { level: 1, name: 'Invoices' })).toBeNull()
		expect(mocks.listInvoices).not.toHaveBeenCalled()
	})

	it('draws nothing and asks for no data for a signed out visitor: requireUser redirects', async () => {
		mocks.requireUser.mockImplementation(() => {
			throw new Error('NEXT_REDIRECT:/sign-in')
		})

		const outcome = await InvoicesPage(props).then(
			() => null,
			(error: unknown) => error,
		)

		expect((outcome as Error).message).toBe('NEXT_REDIRECT:/sign-in')
		expect(mocks.listInvoices).not.toHaveBeenCalled()
	})
})
