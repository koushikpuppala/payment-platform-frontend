// covers: AC-6, AC-11
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import { OverlayDemo } from './OverlayDemo'

vi.mock('next/navigation', () => ({ usePathname: () => '/design' }))

beforeEach(() => {
	stubMatchMedia()
})

describe('OverlayDemo', () => {
	it('opens the dialog, and Cancel closes it and returns focus to Open dialog', async () => {
		render(<OverlayDemo />)

		await userEvent.click(screen.getByRole('button', { name: 'Open dialog' }))

		const dialog = await screen.findByRole('alertdialog', { name: 'Send the receipt again?' })

		await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
		await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
		expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open dialog' }))
	})

	it('closes the dialog when the person confirms, because the demo owns the open state', async () => {
		render(<OverlayDemo />)

		await userEvent.click(screen.getByRole('button', { name: 'Open dialog' }))
		await userEvent.click(await screen.findByRole('button', { name: 'Send receipt' }))

		await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
	})

	it('opens the danger dialog with a red confirm button', async () => {
		render(<OverlayDemo />)

		await userEvent.click(screen.getByRole('button', { name: 'Open danger dialog' }))

		const confirm = await screen.findByRole('button', { name: 'Refund' })

		expect(confirm.className).toContain('bg-danger')
	})

	it('opens only one overlay at a time: the two dialogs are separate', async () => {
		render(<OverlayDemo />)

		await userEvent.click(screen.getByRole('button', { name: 'Open dialog' }))
		await screen.findByRole('alertdialog', { name: 'Send the receipt again?' })

		expect(screen.queryByRole('alertdialog', { name: 'Refund this payment?' })).toBeNull()
	})

	it('opens the drawer with the gallery link marked as the current page', async () => {
		render(<OverlayDemo />)

		await userEvent.click(screen.getByRole('button', { name: 'Open menu drawer' }))

		const drawer = await screen.findByRole('dialog', { name: 'Menu' })

		expect(within(drawer).getByRole('link', { name: 'Gallery' }).getAttribute('aria-current')).toBe(
			'page',
		)
	})

	it('shows the tabs and switches between them', async () => {
		render(<OverlayDemo />)

		expect(screen.getByRole('tabpanel').textContent).toContain('Three attempts')

		await userEvent.click(screen.getByRole('tab', { name: 'Audit log' }))

		expect(screen.getByRole('tabpanel').textContent).toContain('Five events')
	})

	it('shows the tooltip on hover and hides it again', async () => {
		render(<OverlayDemo />)

		const trigger = screen.getByRole('button', { name: 'Hover or focus me' })

		await userEvent.hover(trigger)
		expect(screen.getByRole('tooltip').textContent).toBe('Copies the payment reference')

		await userEvent.unhover(trigger)
		expect(screen.queryByRole('tooltip')).toBeNull()
	})
})
