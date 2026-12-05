// covers: AC-12
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ToastProvider } from 'contexts/ToastContext'
import { ToastDemo } from './ToastDemo'

const draw = () =>
	render(
		<ToastProvider>
			<ToastDemo />
		</ToastProvider>,
	)

describe('ToastDemo', () => {
	it.each([
		['Show success', 'Invoice paid'],
		['Show error', 'Payment failed'],
		['Show info', 'Refund started'],
	])('%s opens the real toast with its message in the status region', async (button, message) => {
		draw()

		await userEvent.click(screen.getByRole('button', { name: button }))

		expect(within(screen.getByRole('status')).getByText(message)).toBeTruthy()
	})

	it('stacks several messages, and each can be dismissed on its own', async () => {
		draw()

		await userEvent.click(screen.getByRole('button', { name: 'Show success' }))
		await userEvent.click(screen.getByRole('button', { name: 'Show error' }))

		const region = screen.getByRole('status')

		expect(within(region).getAllByRole('button', { name: 'Dismiss message' })).toHaveLength(2)

		await userEvent.click(
			within(region).getAllByRole('button', { name: 'Dismiss message' })[0] as HTMLElement,
		)

		expect(within(region).queryByText('Invoice paid')).toBeNull()
		expect(within(region).getByText('Payment failed')).toBeTruthy()
	})
})
