// covers: AC-5, AC-6
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Spinner } from './Spinner'

it('shows the visible word Loading beside the icon, and announces it', async () => {
	render(<Spinner />)

	expect(screen.getByRole('status').textContent).toBe('Loading')
	expect(screen.getByText('Loading')).toBeTruthy()
	await expectNoAxeViolations()
})

it('takes another word', () => {
	render(<Spinner label='Checking the backend' />)

	expect(screen.getByText('Checking the backend')).toBeTruthy()
})

it('is only a hidden icon when decorative', () => {
	const { container } = render(<Spinner decorative />)

	expect(screen.queryByRole('status')).toBeNull()
	expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
})

it('spins only when motion is allowed', () => {
	const { container } = render(<Spinner />)
	const classes = container.querySelector('svg')?.getAttribute('class')?.split(' ') ?? []

	expect(classes).toContain('motion-safe:animate-spin')
	expect(classes).not.toContain('animate-spin')
})
