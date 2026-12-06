// covers: spec 0006 child 0002 AC-8
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { PayInvoiceForm } from './PayInvoiceForm'

const action = vi.hoisted(() => ({ createPayment: vi.fn() }))

vi.mock('actions/payments/createPayment', () => action)

const KEY = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10'
const ID = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c11'

beforeEach(() => action.createPayment.mockReset())

it('posts the invoice id and the key as hidden fields, and nothing the customer can edit', async () => {
	action.createPayment.mockResolvedValue({})

	render(<PayInvoiceForm invoiceId={ID} idempotencyKey={KEY} />)
	await userEvent.click(screen.getByRole('button', { name: 'Pay now' }))

	const data = action.createPayment.mock.calls[0]?.[1] as FormData

	expect([...data.keys()].sort()).toEqual(['idempotencyKey', 'invoiceId'])
	expect(data.get('invoiceId')).toBe(ID)
	expect(data.get('idempotencyKey')).toBe(KEY)
})

it('shows the refusal inline and keeps the button', async () => {
	action.createPayment.mockResolvedValue({
		error: {
			code: 'GATEWAY_TIMEOUT',
			message: 'The payment provider could not start the payment.',
		},
	})

	render(<PayInvoiceForm invoiceId={ID} idempotencyKey={KEY} />)
	await userEvent.click(screen.getByRole('button', { name: 'Pay now' }))

	expect(await screen.findByText(/could not start the payment/)).toBeTruthy()
	expect(screen.getByRole('button', { name: 'Pay now' })).toBeTruthy()
})

it('has no accessibility violations', async () => {
	render(<PayInvoiceForm invoiceId={ID} idempotencyKey={KEY} />)
	await expectNoAxeViolations()
})
