// covers: AC-5
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { EmptyState } from './EmptyState'

it('shows an icon, a title, a line of copy and the next step', async () => {
	const { container } = render(
		<EmptyState
			title='No payments yet'
			description='Payments show up here once a customer pays an invoice.'
			action={<a href='/invoices'>View invoices</a>}
		/>,
	)

	expect(screen.getByText('No payments yet')).toBeTruthy()
	expect(screen.getByText('Payments show up here once a customer pays an invoice.')).toBeTruthy()
	expect(screen.getByRole('link', { name: 'View invoices' })).toBeTruthy()
	expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
	await expectNoAxeViolations()
})

it('needs only a title', () => {
	render(<EmptyState title='Nothing here' />)

	expect(screen.getByText('Nothing here')).toBeTruthy()
})
