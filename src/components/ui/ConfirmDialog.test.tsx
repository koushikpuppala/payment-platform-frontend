// covers: AC-5, AC-6, AC-16
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import type { ConfirmDialogProps } from 'types/components'
import { ConfirmDialog } from './ConfirmDialog'

const Harness = ({
	onConfirm = () => {},
	...props
}: Partial<Omit<ConfirmDialogProps, 'open' | 'onClose'>>) => {
	const [open, setOpen] = useState(false)

	return (
		<>
			<button type='button' onClick={() => setOpen(true)}>
				Refund payment
			</button>
			<ConfirmDialog
				open={open}
				onClose={() => setOpen(false)}
				title='Refund this payment?'
				description='The customer is paid back. This cannot be undone.'
				confirmLabel='Refund'
				onConfirm={onConfirm}
				{...props}
			/>
		</>
	)
}

const openDialog = async () => {
	await userEvent.click(screen.getByRole('button', { name: 'Refund payment' }))

	return screen.findByRole('alertdialog')
}

it('opens as an alert dialog with a title and a description', async () => {
	render(<Harness />)

	const dialog = await openDialog()

	expect(screen.getByRole('alertdialog', { name: 'Refund this payment?' })).toBeTruthy()
	expect(dialog.getAttribute('aria-describedby')).toBeTruthy()
	expect(
		document.getElementById(dialog.getAttribute('aria-describedby') as string)?.textContent,
	).toBe('The customer is paid back. This cannot be undone.')
	await expectNoAxeViolations()
})

it('is not in the page until it is opened', () => {
	render(<Harness />)

	expect(screen.queryByRole('alertdialog')).toBeNull()
})

it('puts focus inside, on Cancel, and keeps it there while tabbing', async () => {
	render(<Harness />)

	const dialog = await openDialog()

	expect(dialog.contains(document.activeElement)).toBe(true)
	expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }))

	for (let press = 0; press < 6; press++) {
		await userEvent.tab()
		expect(dialog.contains(document.activeElement)).toBe(true)
	}
})

it('closes on Escape and gives focus back to the button that opened it', async () => {
	render(<Harness />)

	await openDialog()
	await userEvent.keyboard('{Escape}')

	await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
	expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Refund payment' }))
})

it('closes on Cancel without confirming', async () => {
	const onConfirm = vi.fn()

	render(<Harness onConfirm={onConfirm} />)
	await openDialog()
	await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

	await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
	expect(onConfirm).not.toHaveBeenCalled()
})

it('calls onConfirm when confirmed, and leaves closing to the caller', async () => {
	const onConfirm = vi.fn()

	render(<Harness onConfirm={onConfirm} />)
	await openDialog()
	await userEvent.click(screen.getByRole('button', { name: 'Refund' }))

	expect(onConfirm).toHaveBeenCalledTimes(1)
	expect(screen.getByRole('alertdialog')).toBeTruthy()
})

it('takes another cancel label', async () => {
	render(<Harness cancelLabel='Keep it' />)
	await openDialog()

	expect(screen.getByRole('button', { name: 'Keep it' })).toBeTruthy()
})

it('draws the confirm button red for a danger tone, primary otherwise', async () => {
	const { unmount } = render(<Harness tone='danger' />)

	await openDialog()
	expect(screen.getByRole('button', { name: 'Refund' }).className).toContain('bg-danger')
	unmount()

	render(<Harness />)
	await openDialog()
	expect(screen.getByRole('button', { name: 'Refund' }).className).toContain('bg-primary')
})

it('is an overlay: its own surface, a border, the overlay shadow, on the scrim at 60%', async () => {
	render(<Harness />)

	const dialog = await openDialog()
	const panel = dialog.querySelector('[class*="bg-overlay"]')
	const classes = panel?.className.split(' ') ?? []

	expect(classes).toContain('bg-overlay')
	expect(classes).toContain('border')
	expect(classes).toContain('shadow-(--shadow-overlay)')
	expect(document.querySelector('[class*="bg-scrim/60"]')).not.toBeNull()
})

it('opens and closes only with motion-safe transitions of 200ms', async () => {
	render(<Harness />)

	const dialog = await openDialog()
	const panel = dialog.querySelector('[class*="bg-overlay"]')
	const classes = panel?.className.split(' ') ?? []

	expect(classes).toContain('motion-safe:duration-200')
	expect(classes).toContain('motion-safe:ease-out')
	expect(classes.some(name => /^(transition|duration-|ease-)/.test(name))).toBe(false)
})
