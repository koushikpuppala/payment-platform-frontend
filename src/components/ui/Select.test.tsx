// covers: AC-5, AC-6
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Select } from './Select'

const OPTIONS = [
	{ value: 'all', label: 'All gateways' },
	{ value: 'stripe', label: 'Stripe' },
	{ value: 'razorpay', label: 'Razorpay' },
]

it('is a native select labelled by its Field, with every option', async () => {
	render(<Select label='Gateway' value='all' onChange={vi.fn()} options={OPTIONS} />)

	const select = screen.getByLabelText('Gateway')

	expect(select.tagName).toBe('SELECT')
	expect([...(select as HTMLSelectElement).options].map(option => option.text)).toEqual([
		'All gateways',
		'Stripe',
		'Razorpay',
	])
	await expectNoAxeViolations()
})

it('reports the chosen value, as a keyboard or a pointer would pick it', async () => {
	const onChange = vi.fn()

	render(<Select label='Gateway' value='all' onChange={onChange} options={OPTIONS} />)

	await userEvent.selectOptions(screen.getByLabelText('Gateway'), 'razorpay')

	expect(onChange).toHaveBeenCalledWith('razorpay')
})

it('can be reached with the keyboard', async () => {
	const onChange = vi.fn()

	render(<Select label='Gateway' value='all' onChange={onChange} options={OPTIONS} />)

	await userEvent.tab()
	expect(document.activeElement).toBe(screen.getByLabelText('Gateway'))
})

it('ties help text and the error to the select, and marks it invalid', () => {
	render(
		<Select
			label='Gateway'
			value='all'
			onChange={vi.fn()}
			options={OPTIONS}
			description='Where the payment went.'
			error='Pick one gateway.'
		/>,
	)

	const select = screen.getByLabelText('Gateway')
	const described = (select.getAttribute('aria-describedby') ?? '')
		.split(' ')
		.map(id => document.getElementById(id)?.textContent)

	expect(described).toEqual(['Where the payment went.', 'Pick one gateway.'])
	expect(select.getAttribute('aria-invalid')).toBe('true')
})

it('can be disabled and still has no violations', async () => {
	render(<Select label='Gateway' value='all' onChange={vi.fn()} options={OPTIONS} disabled />)

	expect((screen.getByLabelText('Gateway') as HTMLSelectElement).disabled).toBe(true)
	await expectNoAxeViolations()
})
