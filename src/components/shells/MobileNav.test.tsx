// covers: AC-8, AC-6
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import type { NavItem } from 'types/navigation'
import { MobileNav } from './MobileNav'

vi.mock('next/navigation', () => ({ usePathname: () => '/invoices' }))

const ITEMS: NavItem[] = [
	{ label: 'Invoices', href: '/invoices', icon: 'invoices' },
	{ label: 'Payments', href: '/payments', icon: 'payments' },
]

beforeEach(() => {
	stubMatchMedia()
})

describe('MobileNav', () => {
	it('shows a labelled menu button that is not expanded, in a wrapper hidden from md up', () => {
		const { container } = render(<MobileNav items={ITEMS} />)
		const button = screen.getByRole('button', { name: 'Open menu' })

		expect(button.getAttribute('aria-expanded')).toBe('false')
		expect(container.firstElementChild?.className).toContain('md:hidden')
		expect(screen.queryByRole('dialog')).toBeNull()
	})

	it('opens one drawer with the links and flips aria-expanded', async () => {
		render(<MobileNav items={ITEMS} />)

		await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

		const drawer = await screen.findByRole('dialog', { name: 'Menu' })

		expect(drawer.querySelectorAll('a')).toHaveLength(2)
		expect(
			screen.getByRole('button', { name: 'Open menu', hidden: true }).getAttribute('aria-expanded'),
		).toBe('true')
	})

	it('closes on Escape, flips aria-expanded back and returns focus to the button', async () => {
		render(<MobileNav items={ITEMS} />)

		await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
		await screen.findByRole('dialog')
		await userEvent.keyboard('{Escape}')

		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

		const button = screen.getByRole('button', { name: 'Open menu' })

		expect(button.getAttribute('aria-expanded')).toBe('false')
		expect(document.activeElement).toBe(button)
	})

	it('opens from the keyboard with Enter and with Space', async () => {
		render(<MobileNav items={ITEMS} />)

		screen.getByRole('button', { name: 'Open menu' }).focus()
		await userEvent.keyboard('{Enter}')
		expect(await screen.findByRole('dialog', { name: 'Menu' })).toBeTruthy()
		await userEvent.keyboard('{Escape}')
		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

		await userEvent.keyboard(' ')
		expect(await screen.findByRole('dialog', { name: 'Menu' })).toBeTruthy()
	})
})
