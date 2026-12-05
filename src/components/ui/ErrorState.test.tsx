// covers: AC-5
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { ErrorState } from './ErrorState'

it('is announced as an alert with the message', async () => {
	render(<ErrorState message='The payments could not be loaded.' onRetry={vi.fn()} />)

	const alert = screen.getByRole('alert')

	expect(alert.textContent).toContain('Something went wrong')
	expect(alert.textContent).toContain('The payments could not be loaded.')
	await expectNoAxeViolations()
})

it('always offers a retry, and calls it', async () => {
	const onRetry = vi.fn()

	render(<ErrorState message='Failed.' onRetry={onRetry} />)
	await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

	expect(onRetry).toHaveBeenCalledTimes(1)
})

it('takes its own title', () => {
	render(<ErrorState title='Gateways unavailable' message='Try again soon.' onRetry={vi.fn()} />)

	expect(screen.getByText('Gateways unavailable')).toBeTruthy()
})
