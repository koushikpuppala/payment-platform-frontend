import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { ToastProvider, useToast } from './ToastContext'

const Trigger = () => {
	const { toast } = useToast()

	return (
		<button type='button' onClick={() => toast('Saved.', 'success')}>
			Show
		</button>
	)
}

it('shows a message and lets the user dismiss it', async () => {
	render(
		<ToastProvider>
			<Trigger />
		</ToastProvider>,
	)

	await userEvent.click(screen.getByRole('button', { name: 'Show' }))

	expect(screen.getByText('Saved.')).toBeTruthy()

	await userEvent.click(screen.getByRole('button', { name: 'Dismiss message' }))

	expect(screen.queryByText('Saved.')).toBeNull()
})

it('refuses to be used outside the provider', () => {
	expect(() => render(<Trigger />)).toThrow('useToast must be used within ToastProvider')
})
