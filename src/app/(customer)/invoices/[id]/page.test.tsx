// covers: spec 0006 child 0001 AC-2, AC-8 (no data for another customer's invoice), spec 0005 AC-19
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DETAIL, INVOICE_ID } from 'test/invoiceFixtures'
import InvoiceNotFound from './not-found'
import InvoicePage from './page'

const mocks = vi.hoisted(() => ({
	requireUser: vi.fn(),
	getInvoice: vi.fn(),
	refresh: vi.fn(),
	notFound: vi.fn(() => {
		throw new Error('NEXT_NOT_FOUND')
	}),
}))

vi.mock('actions/auth/requireUser', () => ({ requireUser: mocks.requireUser }))
vi.mock('actions/invoices/getInvoice', () => ({ getInvoice: mocks.getInvoice }))
vi.mock('actions/payments/createPayment', () => ({ createPayment: vi.fn() }))
vi.mock('next/navigation', () => ({
	useRouter: () => ({ refresh: mocks.refresh }),
	usePathname: () => `/invoices/${INVOICE_ID}`,
	notFound: mocks.notFound,
}))

const USER = { id: 'u1', email: 'asha@example.com', role: 'customer', name: 'Asha' }
const props = (id = INVOICE_ID) =>
	({ params: Promise.resolve({ id }) }) as Parameters<typeof InvoicePage>[0]

beforeEach(() => {
	mocks.requireUser.mockReset().mockResolvedValue(USER)
	mocks.getInvoice.mockReset().mockResolvedValue({ ok: true, result: DETAIL, message: 'ok' })
	mocks.notFound.mockClear()
})

it('shows the invoice for the id in the path', async () => {
	render(await InvoicePage(props()))

	expect(mocks.getInvoice).toHaveBeenCalledWith(INVOICE_ID)
	expect(screen.getByRole('heading', { level: 1, name: 'Invoice INV-2026-0001' })).toBeTruthy()
})

it("asks for the not found page, and draws no data, when the invoice is not the caller's", async () => {
	mocks.getInvoice.mockResolvedValue({
		ok: false,
		code: 'NOT_FOUND',
		message: 'Invoice not found.',
	})

	await expect(InvoicePage(props())).rejects.toThrow('NEXT_NOT_FOUND')
	expect(mocks.notFound).toHaveBeenCalledTimes(1)
})

it('shows the retry state when the backend cannot be reached', async () => {
	mocks.getInvoice.mockResolvedValue({ ok: false, code: 'NETWORK_ERROR', message: 'down' })
	render(await InvoicePage(props()))

	expect(screen.getByRole('alert').textContent).toContain('We cannot load your invoices')
	expect(mocks.notFound).not.toHaveBeenCalled()
})

describe('the check', () => {
	it('shows the session retry state and loads nothing when the session cannot be read', async () => {
		mocks.requireUser.mockResolvedValue(null)
		render(await InvoicePage(props()))

		expect(screen.getByRole('alert').textContent).toContain('You are still signed in')
		expect(mocks.getInvoice).not.toHaveBeenCalled()
	})

	it('loads nothing for a signed out visitor: requireUser redirects', async () => {
		mocks.requireUser.mockImplementation(() => {
			throw new Error('NEXT_REDIRECT:/sign-in')
		})

		await expect(InvoicePage(props())).rejects.toThrow('NEXT_REDIRECT:/sign-in')
		expect(mocks.getInvoice).not.toHaveBeenCalled()
	})
})

describe('the not found page', () => {
	it('has one heading and a way back, and no invoice data', () => {
		render(<InvoiceNotFound />)

		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
		expect(screen.getByRole('link', { name: 'Back to your invoices' }).getAttribute('href')).toBe(
			'/invoices',
		)
		expect(screen.queryByText(/INV-/)).toBeNull()
	})
})

it('draws the Pay form with a fresh idempotency key on every render (spec 0006 child 0002 AC-8)', async () => {
	const keyOf = (container: HTMLElement) =>
		(container.querySelector('input[name=idempotencyKey]') as HTMLInputElement).value

	const first = render(await InvoicePage(props()))
	const second = render(await InvoicePage(props()))

	expect(keyOf(first.container)).toMatch(/^[0-9a-f-]{36}$/)
	expect(keyOf(first.container)).not.toBe(keyOf(second.container))
})
