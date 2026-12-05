// covers: AC-5, AC-12
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import type { ToastEntry } from 'types/toast'
import { ToastViewport } from './ToastViewport'

const TOASTS: ToastEntry[] = [
	{ id: 1, message: 'Invoice paid', type: 'success' },
	{ id: 2, message: 'Payment failed', type: 'error' },
	{ id: 3, message: 'Refund started', type: 'info' },
]

it('announces each message politely in a status region', async () => {
	render(<ToastViewport toasts={TOASTS} onDismiss={() => {}} />)

	const region = screen.getByRole('status')

	expect(region.getAttribute('aria-live')).toBe('polite')

	for (const toast of TOASTS) expect(screen.getByText(toast.message)).toBeTruthy()

	await expectNoAxeViolations()
})

it('dismisses the message whose button was pressed', async () => {
	const onDismiss = vi.fn()

	render(<ToastViewport toasts={TOASTS} onDismiss={onDismiss} />)

	await userEvent.click(screen.getAllByRole('button', { name: 'Dismiss message' })[1])

	expect(onDismiss).toHaveBeenCalledWith(2)
})

it('shows the kind of message with an icon, never colour alone', () => {
	const { container } = render(<ToastViewport toasts={TOASTS} onDismiss={() => {}} />)

	// One kind icon and one close icon per message, all hidden from assistive tech.
	const icons = container.querySelectorAll('svg')

	expect(icons).toHaveLength(TOASTS.length * 2)

	for (const icon of icons) expect(icon.getAttribute('aria-hidden')).toBe('true')
})

it('draws each message as an overlay: token surface, border and the overlay shadow', () => {
	render(<ToastViewport toasts={[TOASTS[0]]} onDismiss={() => {}} />)

	const classes = screen.getByText('Invoice paid').parentElement?.className.split(' ') ?? []

	expect(classes).toContain('bg-overlay')
	expect(classes).toContain('border')
	expect(classes).toContain('shadow-(--shadow-overlay)')
	expect(classes).toContain('border-success')
})

it('renders an empty region with no messages', () => {
	render(<ToastViewport toasts={[]} onDismiss={() => {}} />)

	expect(screen.getByRole('status').children).toHaveLength(0)
})
