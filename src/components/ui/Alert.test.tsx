// covers: AC-5
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Alert } from './Alert'

it.each([
	['info', 'status'],
	['success', 'status'],
	['warning', 'alert'],
	['danger', 'alert'],
] as const)('announces a %s alert as a %s', (tone, role) => {
	render(
		<Alert tone={tone} title='Heads up'>
			Details here
		</Alert>,
	)

	expect(screen.getByRole(role).textContent).toContain('Heads up')
	expect(screen.getByText('Details here')).toBeTruthy()
})

it('is info when it has no tone', () => {
	render(<Alert title='Note' />)

	expect(screen.getByRole('status').className).toContain('bg-info-soft')
})

it.each(['info', 'success', 'warning', 'danger'] as const)(
	'draws %s in its ink on its soft tint, with an icon, so colour is never alone',
	tone => {
		const { container } = render(<Alert tone={tone} title='Title' />)
		const classes = (container.firstElementChild?.className ?? '').split(' ')

		expect(classes).toContain(`bg-${tone}-soft`)
		expect(classes).toContain(`text-${tone}`)
		expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
	},
)

it('has no accessibility violations', async () => {
	render(
		<>
			<Alert tone='danger' title='Payment failed'>
				The bank declined the card.
			</Alert>
			<Alert title='Receipt sent' />
		</>,
	)

	await expectNoAxeViolations()
})
