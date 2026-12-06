// covers: spec 0007 child 0003 AC-7
import { render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { ATTEMPT, REVIEW } from 'test/staffPaymentFixtures'
import { PaymentReviewView } from './PaymentReviewView'
import { StaffPaymentFilterForm } from './StaffPaymentFilterForm'

vi.mock('next/navigation', () => ({ usePathname: () => '/staff/payments/x' }))

it('shows failures in words and flags the odd event with a badge, not colour alone', () => {
	render(<PaymentReviewView review={REVIEW} area='staff' />)

	const attempts = screen.getByRole('table', { name: 'Attempts' })
	const events = screen.getByRole('table', { name: 'Provider events' })

	expect(within(attempts).getByText('The payment page expired')).toBeTruthy()
	expect(within(events).getByText('Needs attention')).toBeTruthy()
	expect(within(events).getByText('The amount did not match, no money was applied')).toBeTruthy()
	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
})

it('says so when there are no events, and shows an unknown failure code as itself', () => {
	render(
		<PaymentReviewView
			area='staff'
			review={{
				...REVIEW,
				events: [],
				attempts: [{ ...ATTEMPT, failureCode: 'weird_code' }],
			}}
		/>,
	)

	expect(screen.getByText('No provider events yet.')).toBeTruthy()
	expect(screen.getByText('weird_code')).toBeTruthy()
})

it('has a plain GET filter form that keeps the values it was given', () => {
	const { container } = render(
		<StaffPaymentFilterForm
			area='staff'
			values={{ customer: 'asha', status: 'FAILED', hasFailedAttempt: true }}
		/>,
	)
	const form = container.querySelector('form') as HTMLFormElement

	expect(form.method).toBe('get')
	expect((screen.getByLabelText('Customer') as HTMLInputElement).value).toBe('asha')
	expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('FAILED')
	expect(
		screen.getByRole('checkbox', { name: 'Had a failed attempt' }).getAttribute('aria-checked'),
	).toBe('true')
})

it('has no accessibility violations', async () => {
	const { rerender } = render(<PaymentReviewView review={REVIEW} area='staff' />)

	await expectNoAxeViolations()
	rerender(<StaffPaymentFilterForm values={{}} area='staff' />)
	await expectNoAxeViolations()
})
