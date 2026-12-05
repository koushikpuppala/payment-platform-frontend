// covers: AC-8
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { UserBadge } from './UserBadge'

describe('UserBadge', () => {
	it('shows the name and the role label, and an avatar that screen readers skip', async () => {
		const { container } = render(<UserBadge user={{ name: 'Asha Rao', roleLabel: 'Customer' }} />)

		expect(screen.getByText('Asha Rao')).toBeTruthy()
		expect(screen.getByText('Customer')).toBeTruthy()
		expect(container.querySelector('[aria-hidden=true]')?.textContent).toBe('AR')
		await expectNoAxeViolations()
	})

	it('hides the text from sight on small screens, where only the avatar fits', () => {
		const { container } = render(<UserBadge user={{ name: 'Asha Rao', roleLabel: 'Customer' }} />)
		const text = screen.getByText('Asha Rao').parentElement

		expect(text?.className).toContain('sr-only')
		expect(text?.className).toContain('sm:flex')
		expect(container.querySelector('[aria-hidden=true]')).not.toBeNull()
	})

	it('truncates a very long name instead of stretching the top bar', () => {
		render(
			<UserBadge
				user={{ name: 'A very long name '.repeat(8), roleLabel: 'Administrator of everything' }}
			/>,
		)

		expect(screen.getByText(/A very long name/).className).toContain('truncate')
	})

	it('shows a question mark avatar for an empty name, without throwing', () => {
		const { container } = render(<UserBadge user={{ name: '', roleLabel: 'Not signed in' }} />)

		expect(container.querySelector('[aria-hidden=true]')?.textContent).toBe('?')
	})
})
