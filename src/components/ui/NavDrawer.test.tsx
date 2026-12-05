// covers: AC-5, AC-6, AC-8
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { stubMatchMedia } from 'test/stubMatchMedia'
import type { NavItem } from 'types/navigation'
import { NavDrawer } from './NavDrawer'

let pathname = '/admin/payments'

vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

beforeEach(() => {
	pathname = '/admin/payments'
	stubMatchMedia()
})

const ITEMS: NavItem[] = [
	{ label: 'Overview', href: '/admin', icon: 'dashboard' },
	{ label: 'Payments', href: '/admin/payments', icon: 'payments' },
	{ label: 'Gateways', href: '/admin/gateways', icon: 'gateways' },
]

const Harness = () => {
	const [open, setOpen] = useState(false)

	return (
		<>
			<button type='button' onClick={() => setOpen(true)}>
				Open menu
			</button>
			<NavDrawer items={ITEMS} open={open} onOpenChange={setOpen} />
		</>
	)
}

const openDrawer = async () => {
	await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

	return screen.findByRole('dialog', { name: 'Menu' })
}

it('opens as a dialog with a title, the links and the theme switch', async () => {
	render(<Harness />)

	const drawer = await openDrawer()

	expect(screen.getAllByRole('link').map(link => link.textContent)).toEqual([
		'Overview',
		'Payments',
		'Gateways',
	])
	expect(drawer.querySelector('[role=radiogroup]')?.getAttribute('aria-label')).toBe('Colour theme')
	await expectNoAxeViolations()
})

it('marks only the current page with aria-current, the longest match', async () => {
	render(<Harness />)
	await openDrawer()

	const marked = screen
		.getAllByRole('link')
		.filter(link => link.getAttribute('aria-current') === 'page')

	expect(marked.map(link => link.textContent)).toEqual(['Payments'])
})

it('marks the overview on its own page', async () => {
	pathname = '/admin'
	render(<Harness />)
	await openDrawer()

	expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe('page')
	expect(screen.getByRole('link', { name: 'Payments' }).getAttribute('aria-current')).toBeNull()
})

it('closes on Escape and returns focus to the menu button', async () => {
	render(<Harness />)
	await openDrawer()
	await userEvent.keyboard('{Escape}')

	await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
	expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open menu' }))
})

it('closes when a link is chosen', async () => {
	render(<Harness />)
	await openDrawer()
	await userEvent.click(screen.getByRole('link', { name: 'Gateways' }))

	await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

it('closes from its close button', async () => {
	render(<Harness />)
	await openDrawer()
	await userEvent.click(screen.getByRole('button', { name: 'Close menu' }))

	await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

it('traps focus while open', async () => {
	render(<Harness />)

	const drawer = await openDrawer()

	for (let press = 0; press < 12; press++) {
		await userEvent.tab()
		expect(drawer.contains(document.activeElement)).toBe(true)
	}
})

it('is an overlay on the scrim: its own surface, a border and the overlay shadow', async () => {
	render(<Harness />)

	const drawer = await openDrawer()
	const panel = drawer.querySelector('[class*="bg-overlay"]')
	const classes = panel?.className.split(' ') ?? []

	expect(classes).toContain('border-r')
	expect(classes).toContain('shadow-(--shadow-overlay)')
	expect(document.querySelector('[class*="bg-scrim/60"]')).not.toBeNull()
})
