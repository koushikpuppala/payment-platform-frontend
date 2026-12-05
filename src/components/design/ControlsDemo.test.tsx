// covers: AC-5, AC-6, AC-11
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { ControlsDemo } from './ControlsDemo'

it('shows the select, checkbox and switch in each state, with no accessibility violation', async () => {
	render(<ControlsDemo />)

	expect(screen.getByLabelText('Gateway').tagName).toBe('SELECT')
	expect(
		screen.getByRole('checkbox', { name: 'Email me a receipt' }).getAttribute('aria-checked'),
	).toBe('true')
	expect(
		screen.getByRole('checkbox', { name: 'Accept the terms' }).getAttribute('aria-invalid'),
	).toBe('true')
	expect(screen.getByRole('switch', { name: 'Gateway enabled' }).getAttribute('aria-checked')).toBe(
		'true',
	)
	await expectNoAxeViolations()
})

it('changes the live select, toggles the live checkbox and switch with Space', async () => {
	render(<ControlsDemo />)

	await userEvent.selectOptions(screen.getByLabelText('Gateway'), 'razorpay')
	expect((screen.getByLabelText('Gateway') as HTMLSelectElement).value).toBe('razorpay')

	screen.getByRole('checkbox', { name: 'Email me a receipt' }).focus()
	await userEvent.keyboard(' ')
	expect(
		screen.getByRole('checkbox', { name: 'Email me a receipt' }).getAttribute('aria-checked'),
	).toBe('false')

	screen.getByRole('switch', { name: 'Gateway enabled' }).focus()
	await userEvent.keyboard(' ')
	expect(screen.getByRole('switch', { name: 'Gateway enabled' }).getAttribute('aria-checked')).toBe(
		'false',
	)
})

it('leaves the disabled and the fixed example controls where they are', async () => {
	render(<ControlsDemo />)

	await userEvent.click(screen.getByText('Locked option'))
	await userEvent.click(screen.getByRole('switch', { name: 'Maintenance mode' }))

	expect(screen.getByRole('checkbox', { name: 'Locked option' }).getAttribute('aria-checked')).toBe(
		'true',
	)
	expect(
		screen.getByRole('switch', { name: 'Maintenance mode' }).getAttribute('aria-checked'),
	).toBe('false')
})
