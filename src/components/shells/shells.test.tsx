// covers: AC-8, AC-9
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen, waitFor, within } from '@testing-library/react'
import axe from 'axe-core'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { NAV_ITEMS } from 'constants/navigation'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { stubMatchMedia } from 'test/stubMatchMedia'
import type { ShellUser } from 'types/navigation'
import { AdminShell } from './AdminShell'
import { AuthShell } from './AuthShell'
import { CustomerShell } from './CustomerShell'
import { StaffShell } from './StaffShell'
import { UserBadge } from './UserBadge'

let pathname = '/'

vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

beforeEach(() => {
	pathname = '/'
	stubMatchMedia()
})

const USER: ShellUser = { name: 'Asha Rao', roleLabel: 'Customer' }
const page = <h1>Page title</h1>

const NAVIGATION_SHELLS = [
	{
		name: 'customer',
		density: 'comfortable',
		draw: (): ReactElement => (
			<CustomerShell navItems={NAV_ITEMS.customer} userMenu={<UserBadge user={USER} />}>
				{page}
			</CustomerShell>
		),
		current: ['/invoices/inv_1', 'Invoices'],
	},
	{
		name: 'staff',
		density: 'compact',
		draw: (): ReactElement => (
			<StaffShell navItems={NAV_ITEMS.staff} userMenu={<UserBadge user={USER} />}>
				{page}
			</StaffShell>
		),
		current: ['/staff/payments', 'Payments'],
	},
	{
		name: 'admin',
		density: 'compact',
		draw: (): ReactElement => (
			<AdminShell navItems={NAV_ITEMS.admin} userMenu={<UserBadge user={USER} />}>
				{page}
			</AdminShell>
		),
		current: ['/admin/payments', 'Payments'],
	},
] as const

it.each(NAVIGATION_SHELLS)(
	'$name shell has data-density $density on its root',
	({ draw, density }) => {
		const { container } = render(draw())

		expect(container.firstElementChild?.getAttribute('data-density')).toBe(density)
	},
)

it('gives the auth shell the comfortable density too', () => {
	const { container } = render(<AuthShell>{page}</AuthShell>)

	expect(container.firstElementChild?.getAttribute('data-density')).toBe('comfortable')
})

it.each(NAVIGATION_SHELLS)(
	'$name shell has one main region holding the page, and a skip link to it',
	({ draw }) => {
		render(draw())

		const main = screen.getByRole('main')

		expect(main.id).toBe('main')
		expect(within(main).getByRole('heading', { name: 'Page title' })).toBeTruthy()
		expect(screen.getByRole('link', { name: 'Skip to content' }).getAttribute('href')).toBe('#main')
	},
)

it.each(NAVIGATION_SHELLS)(
	'$name shell marks the current page with aria-current',
	({ draw, current }) => {
		pathname = current[0]
		render(draw())

		const marked = screen
			.getAllByRole('link')
			.filter(link => link.getAttribute('aria-current') === 'page')

		expect(marked.map(link => link.textContent)).toEqual([current[1]])
	},
)

it('marks only the overview on the admin overview page, and only Payments on its sub page', () => {
	pathname = '/admin'

	const { unmount } = render(
		<AdminShell navItems={NAV_ITEMS.admin} userMenu={<UserBadge user={USER} />}>
			{page}
		</AdminShell>,
	)

	expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe('page')
	expect(screen.getByRole('link', { name: 'Payments' }).getAttribute('aria-current')).toBeNull()
	unmount()

	pathname = '/admin/payments'
	render(
		<AdminShell navItems={NAV_ITEMS.admin} userMenu={<UserBadge user={USER} />}>
			{page}
		</AdminShell>,
	)

	expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBeNull()
	expect(screen.getByRole('link', { name: 'Payments' }).getAttribute('aria-current')).toBe('page')
})

it.each(NAVIGATION_SHELLS)(
	'$name shell shows the wordmark, the user and a theme switch in the top bar',
	({ draw }) => {
		render(draw())

		expect(screen.getAllByRole('link', { name: 'Payment Platform' }).length).toBeGreaterThan(0)
		expect(screen.getByText('Asha Rao')).toBeTruthy()
		expect(screen.getByText('Customer')).toBeTruthy()

		const toggle = screen.getByRole('radiogroup', { name: 'Colour theme' })

		// From md up it sits in the top bar, hidden below md (the drawer footer holds it there).
		expect(toggle.parentElement?.className).toContain('hidden')
		expect(toggle.parentElement?.className).toContain('md:block')
	},
)

it('draws the sidebar of the staff and admin shells from md up, and none for the customer', () => {
	const customer = render(NAVIGATION_SHELLS[0].draw())

	expect(customer.container.querySelector('aside')).toBeNull()
	customer.unmount()

	for (const shell of [NAVIGATION_SHELLS[1], NAVIGATION_SHELLS[2]]) {
		const { container, unmount } = render(shell.draw())
		const aside = container.querySelector('aside')

		expect(aside?.className).toContain('hidden')
		expect(aside?.className).toContain('md:flex')
		unmount()
	}
})

it.each(NAVIGATION_SHELLS)(
	'$name shell opens one drawer from its menu button and closes it on Escape, returning focus',
	async ({ draw }) => {
		render(draw())

		const button = screen.getByRole('button', { name: 'Open menu' })

		expect(button.getAttribute('aria-expanded')).toBe('false')
		await userEvent.click(button)

		const drawer = await screen.findByRole('dialog', { name: 'Menu' })

		expect(screen.getAllByRole('dialog')).toHaveLength(1)
		expect(within(drawer).getByRole('radiogroup', { name: 'Colour theme' })).toBeTruthy()

		await userEvent.keyboard('{Escape}')
		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
		expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open menu' }))
	},
)

it.each(NAVIGATION_SHELLS)(
	'$name shell closes its drawer when a link is chosen',
	async ({ draw }) => {
		render(draw())
		await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

		const drawer = await screen.findByRole('dialog', { name: 'Menu' })

		await userEvent.click(within(drawer).getAllByRole('link')[0] as HTMLElement)
		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
	},
)

it.each(NAVIGATION_SHELLS)('$name shell has no accessibility violations', async ({ draw }) => {
	render(draw())

	await expectNoAxeViolations()
})

it('draws the auth shell as a centred card with the theme switch in the corner and no navigation', async () => {
	render(<AuthShell>{page}</AuthShell>)

	expect(screen.queryByRole('navigation')).toBeNull()
	expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull()
	expect(
		screen.getByRole('radiogroup', { name: 'Colour theme' }).parentElement?.className,
	).toContain('absolute')
	expect(within(screen.getByRole('main')).getByRole('heading', { name: 'Page title' })).toBeTruthy()
	await expectNoAxeViolations()
})

// covers: spec 0005 AC-20 (found by a real browser axe run: the unit helper switches the `region` rule off)
it('keeps every piece of the auth shell inside a landmark: the wordmark and theme switch are in the banner', async () => {
	render(<AuthShell>{page}</AuthShell>)

	const banner = screen.getByRole('banner')

	expect(within(banner).getByRole('link', { name: /payment platform/i })).toBeTruthy()
	expect(within(banner).getByRole('radiogroup', { name: 'Colour theme' })).toBeTruthy()

	const results = await axe.run(document.body, { runOnly: ['region'] })

	expect(results.violations.map(violation => violation.id)).toEqual([])
})

it('shows the same wordmark in every shell', () => {
	for (const ui of [
		NAVIGATION_SHELLS[0].draw(),
		NAVIGATION_SHELLS[1].draw(),
		<AuthShell key='auth'>{page}</AuthShell>,
	]) {
		const { unmount } = render(ui)

		expect(screen.getAllByRole('link', { name: 'Payment Platform' })[0]?.getAttribute('href')).toBe(
			'/',
		)
		unmount()
	}
})

it('renders for any props and holds no sign in, role or session logic', () => {
	const files = readdirSync(join(process.cwd(), 'src/components/shells')).filter(
		name => name.endsWith('.tsx') && !name.endsWith('.test.tsx'),
	)

	expect(files.length).toBeGreaterThan(5)

	for (const file of files) {
		const source = readFileSync(join(process.cwd(), 'src/components/shells', file), 'utf8')

		expect(source, file).not.toMatch(
			/next\/headers|cookies\(|getSession|useSession|getUser|signIn\(|role ===/,
		)
	}

	render(
		<CustomerShell navItems={[]} userMenu={null}>
			{page}
		</CustomerShell>,
	)

	expect(screen.getByRole('main')).toBeTruthy()
})
