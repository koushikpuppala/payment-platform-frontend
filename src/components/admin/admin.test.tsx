// covers: spec 0008 G-AC-1, G-AC-3
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { GATEWAYS } from 'test/adminFixtures'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { ATTEMPT, REVIEW } from 'test/staffPaymentFixtures'
import { GatewayForm } from './GatewayForm'
import { ReconcileButton } from './ReconcileButton'
import { RefundForm } from './RefundForm'

const actions = vi.hoisted(() => ({
	updateGateway: vi.fn(),
	reconcilePayment: vi.fn(),
	createRefund: vi.fn(),
}))

vi.mock('actions/admin/updateGateway', () => ({ updateGateway: actions.updateGateway }))
vi.mock('actions/admin/reconcilePayment', () => ({ reconcilePayment: actions.reconcilePayment }))
vi.mock('actions/admin/createRefund', () => ({ createRefund: actions.createRefund }))

const KEY = '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10'
const [stripe, razorpay, cashfree] = GATEWAYS as [
	(typeof GATEWAYS)[number],
	(typeof GATEWAYS)[number],
	(typeof GATEWAYS)[number],
]

beforeEach(() => {
	for (const action of Object.values(actions)) action.mockReset().mockResolvedValue({})
})

it('shows a gateway with its state, and posts the gateway name, the switch and the weight', async () => {
	render(<GatewayForm gateway={stripe} />)

	await userEvent.click(screen.getByRole('button', { name: 'Save stripe' }))

	const data = actions.updateGateway.mock.calls[0]?.[1] as FormData

	expect(data.get('gateway')).toBe('STRIPE')
	expect(data.get('enabled')).toBe('on')
	expect(data.get('weight')).toBe('100')
})

it('disables the switch and says why when the server has no keys for a gateway', () => {
	render(<GatewayForm gateway={cashfree} />)

	expect(screen.getByRole('checkbox', { name: 'Enabled' }).hasAttribute('data-disabled')).toBe(true)
	expect(screen.getByText('No provider keys on this server')).toBeTruthy()
})

it('shows a down gateway by word and icon, and a refusal from the server inline', async () => {
	actions.updateGateway.mockResolvedValue({
		error: { code: 'UNPROCESSABLE', message: 'The last enabled gateway cannot be switched off.' },
	})
	render(<GatewayForm gateway={razorpay} />)
	await userEvent.click(screen.getByRole('button', { name: 'Save razorpay' }))

	expect(await screen.findByText('The last enabled gateway cannot be switched off.')).toBeTruthy()
	expect(screen.getByText('Down')).toBeTruthy()
})

it('posts the payment id to reconcile, and shows the result', async () => {
	actions.reconcilePayment.mockResolvedValue({ done: true })
	render(<ReconcileButton paymentId={REVIEW.id} />)
	await userEvent.click(screen.getByRole('button', { name: 'Reconcile with the provider' }))

	const [[, form]] = actions.reconcilePayment.mock.calls as unknown as [[unknown, FormData]]

	expect(form.get('paymentId')).toBe(REVIEW.id)
	expect(await screen.findByText(/Checked with the provider/)).toBeTruthy()
})

it('offers only succeeded attempts to refund, with a hidden payment id and key, and nothing when there are none', () => {
	const succeeded = { ...ATTEMPT, status: 'SUCCEEDED' as const }
	const { container, rerender } = render(
		<RefundForm paymentId={REVIEW.id} attempts={[succeeded]} currency='INR' idempotencyKey={KEY} />,
	)

	expect((container.querySelector('input[name=idempotencyKey]') as HTMLInputElement).value).toBe(
		KEY,
	)
	expect((container.querySelector('input[name=paymentId]') as HTMLInputElement).value).toBe(
		REVIEW.id,
	)
	expect(screen.getAllByRole('option', { name: /Attempt 1 on STRIPE/ })).toHaveLength(1)

	rerender(
		<RefundForm
			paymentId={REVIEW.id}
			attempts={REVIEW.attempts}
			currency='INR'
			idempotencyKey={KEY}
		/>,
	)
	expect(container.querySelector('form')).toBeNull()
})

it('keeps what the admin typed in the refund form after a refusal, and clears the amount after a start', async () => {
	const succeeded = { ...ATTEMPT, status: 'SUCCEEDED' as const }

	actions.createRefund.mockResolvedValueOnce({
		error: { code: 'REFUND_EXCEEDS_REFUNDABLE', message: 'Too much.' },
		fieldErrors: { amount: 'Enter an amount like 250' },
	})
	render(
		<RefundForm paymentId={REVIEW.id} attempts={[succeeded]} currency='INR' idempotencyKey={KEY} />,
	)
	await userEvent.type(screen.getByLabelText('Amount (INR)'), '999')
	await userEvent.selectOptions(screen.getByLabelText('Reason'), 'OTHER')
	await userEvent.click(screen.getByRole('button', { name: 'Start refund' }))

	expect(await screen.findByText('Too much.')).toBeTruthy()
	expect((screen.getByLabelText('Amount (INR)') as HTMLInputElement).value).toBe('999')
	expect((screen.getByLabelText('Reason') as HTMLSelectElement).value).toBe('OTHER')

	actions.createRefund.mockResolvedValueOnce({ done: true })
	await userEvent.click(screen.getByRole('button', { name: 'Start refund' }))

	expect(await screen.findByText(/The refund was started/)).toBeTruthy()
	expect((screen.getByLabelText('Amount (INR)') as HTMLInputElement).value).toBe('')
})

it('keeps the weight the admin typed in the gateway form after a refusal', async () => {
	actions.updateGateway.mockResolvedValueOnce({
		error: { code: 'UNPROCESSABLE', message: 'Not saved.' },
	})
	render(<GatewayForm gateway={stripe} />)

	const weight = screen.getByLabelText('Weight (0 to 100)') as HTMLInputElement

	await userEvent.clear(weight)
	await userEvent.type(weight, '40')
	await userEvent.click(screen.getByRole('button', { name: 'Save stripe' }))

	expect(await screen.findByText('Not saved.')).toBeTruthy()
	expect((screen.getByLabelText('Weight (0 to 100)') as HTMLInputElement).value).toBe('40')
})

it('has no accessibility violations', async () => {
	const succeeded = { ...ATTEMPT, status: 'SUCCEEDED' as const }
	const { rerender } = render(<GatewayForm gateway={razorpay} />)

	await expectNoAxeViolations()
	rerender(<ReconcileButton paymentId={REVIEW.id} />)
	await expectNoAxeViolations()
	rerender(
		<RefundForm paymentId={REVIEW.id} attempts={[succeeded]} currency='INR' idempotencyKey={KEY} />,
	)
	await expectNoAxeViolations()
})
