// covers: AC-5, AC-11
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { FieldDemo } from './FieldDemo'

it('shows the text field in four states: empty, multiline, error and disabled', async () => {
	render(<FieldDemo />)

	expect(screen.getByLabelText('Customer email').tagName).toBe('INPUT')
	expect(screen.getByLabelText('Note for the finance team').tagName).toBe('TEXTAREA')
	expect(screen.getByLabelText('Invoice number').getAttribute('aria-invalid')).toBe('true')
	expect((screen.getByLabelText('Currency') as HTMLInputElement).disabled).toBe(true)
	await expectNoAxeViolations()
})

it('takes typing in the two live fields', async () => {
	render(<FieldDemo />)

	await userEvent.type(screen.getByLabelText('Customer email'), 'asha')
	await userEvent.type(screen.getByLabelText('Note for the finance team'), 'paid')

	expect((screen.getByLabelText('Customer email') as HTMLInputElement).value).toBe('asha')
	expect((screen.getByLabelText('Note for the finance team') as HTMLTextAreaElement).value).toBe(
		'paid',
	)
})

it('links the error to its field, and leaves the disabled field unchanged by typing', async () => {
	render(<FieldDemo />)

	const invoice = screen.getByLabelText('Invoice number')
	const described = document.getElementById(invoice.getAttribute('aria-describedby') as string)

	expect(described?.textContent).toBe('This invoice number is already used.')

	await userEvent.type(screen.getByLabelText('Currency'), 'USD')
	expect((screen.getByLabelText('Currency') as HTMLInputElement).value).toBe('INR')
})
