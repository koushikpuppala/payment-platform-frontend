// covers: AC-5, AC-6, AC-16
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { DropdownMenu } from './DropdownMenu'

const setup = () => {
	const onRetry = vi.fn()
	const onCancel = vi.fn()

	render(
		<DropdownMenu
			label='Actions'
			items={[
				{ label: 'Retry payment', onSelect: onRetry },
				{ label: 'View invoice', href: '/invoices/inv_1' },
				{ label: 'Cancel payment', onSelect: onCancel, tone: 'danger' },
			]}
		/>,
	)

	return { onRetry, onCancel }
}

const openMenu = async () => {
	await userEvent.click(screen.getByRole('button', { name: 'Actions' }))

	return screen.findByRole('menu')
}

it('opens a menu of items when the button is pressed', async () => {
	setup()

	await openMenu()

	expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toEqual([
		'Retry payment',
		'View invoice',
		'Cancel payment',
	])
	await expectNoAxeViolations()
})

it('draws a link item as a real link, and an action item as a button', async () => {
	setup()
	await openMenu()

	expect(screen.getByRole('menuitem', { name: 'View invoice' }).getAttribute('href')).toBe(
		'/invoices/inv_1',
	)
	expect(screen.getByRole('menuitem', { name: 'Retry payment' }).tagName).toBe('BUTTON')
})

it('moves with the arrow keys and picks with Enter', async () => {
	const { onCancel } = setup()

	await openMenu()
	await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
	await userEvent.keyboard('{Enter}')

	expect(onCancel).toHaveBeenCalledTimes(1)
})

it('picks an item with a click', async () => {
	const { onRetry } = setup()

	await openMenu()
	await userEvent.click(screen.getByRole('menuitem', { name: 'Retry payment' }))

	expect(onRetry).toHaveBeenCalledTimes(1)
	await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
})

it('closes on Escape and gives focus back to its button', async () => {
	setup()
	await openMenu()
	await userEvent.keyboard('{Escape}')

	await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
	expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Actions' }))
})

it('draws the menu as an overlay: its own surface, a border and the overlay shadow', async () => {
	setup()

	const menu = await openMenu()
	const classes = menu.className.split(' ')

	expect(classes).toContain('bg-overlay')
	expect(classes).toContain('border')
	expect(classes).toContain('shadow-(--shadow-overlay)')
})

it('shows the danger item in the danger ink', async () => {
	setup()
	await openMenu()

	expect(screen.getByRole('menuitem', { name: 'Cancel payment' }).className).toContain(
		'text-danger',
	)
})

it('keeps the danger ink on a danger item while it has focus', async () => {
	setup()
	await openMenu()

	expect(screen.getByRole('menuitem', { name: 'Cancel payment' }).className).toContain(
		'data-focus:text-danger',
	)
})
