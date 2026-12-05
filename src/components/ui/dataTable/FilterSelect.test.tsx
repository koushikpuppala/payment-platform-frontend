// covers: AC-10
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FilterSelect } from './FilterSelect'

const filter = {
	id: 'gateway',
	label: 'Gateway',
	options: [
		{ label: 'All gateways', value: '' },
		{ label: 'Stripe', value: 'stripe' },
	],
}

describe('FilterSelect', () => {
	it('shows no clear button while nothing is filtered', () => {
		render(<FilterSelect filter={filter} value='' onChange={vi.fn()} />)

		expect(screen.queryByRole('button', { name: 'Clear Gateway' })).toBeNull()
	})

	it('shows a clear button once a gateway is chosen, and it resets the filter', async () => {
		const onChange = vi.fn()

		render(<FilterSelect filter={filter} value='stripe' onChange={onChange} />)
		await userEvent.click(screen.getByRole('button', { name: 'Clear Gateway' }))

		expect(onChange).toHaveBeenCalledWith('')
	})

	it('reports the gateway chosen in the select', async () => {
		const onChange = vi.fn()

		render(<FilterSelect filter={filter} value='' onChange={onChange} />)
		await userEvent.selectOptions(screen.getByLabelText('Gateway'), 'stripe')

		expect(onChange).toHaveBeenCalledWith('stripe')
	})
})
