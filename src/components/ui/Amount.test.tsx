// covers: AC-4, AC-5
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Amount } from './Amount'

it('shows the money in tabular figures', async () => {
	render(<Amount money={{ amount: 12345600, currency: 'INR' }} />)

	const text = screen.getByText('₹1,23,456.00')

	expect(text.className).toContain('tabular-nums')
	await expectNoAxeViolations()
})

it('shows dollars and a negative amount', () => {
	render(
		<>
			<Amount money={{ amount: 123456, currency: 'USD' }} />
			<Amount money={{ amount: -1000, currency: 'INR' }} />
		</>,
	)

	expect(screen.getByText('$1,234.56')).toBeTruthy()
	expect(screen.getByText('-₹10.00')).toBeTruthy()
})

it('lets the caller add a class, for example to right align it', () => {
	render(<Amount money={{ amount: 0, currency: 'INR' }} className='text-right' />)

	expect(screen.getByText('₹0.00').className).toContain('text-right')
})
