// covers: AC-8
import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import type { NavItem } from 'types/navigation'
import { NavLinks } from './NavLinks'

let pathname = '/'

vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

const ITEMS: NavItem[] = [
	{ label: 'Overview', href: '/admin', icon: 'dashboard' },
	{ label: 'Payments', href: '/admin/payments', icon: 'payments' },
]

beforeEach(() => {
	pathname = '/'
})

describe('NavLinks', () => {
	it('is a navigation named Main with one link for each item, each with a hidden icon', async () => {
		render(<NavLinks items={ITEMS} orientation='vertical' />)

		const nav = screen.getByRole('navigation', { name: 'Main' })

		expect(
			within(nav)
				.getAllByRole('link')
				.map(link => link.textContent),
		).toEqual(['Overview', 'Payments'])

		for (const link of within(nav).getAllByRole('link')) {
			expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
		}

		await expectNoAxeViolations()
	})

	it('lays the links out in a column when vertical and in a row when horizontal', () => {
		const { container, rerender } = render(<NavLinks items={ITEMS} orientation='vertical' />)

		expect(container.querySelector('ul')?.className).toContain('flex-col')

		rerender(<NavLinks items={ITEMS} orientation='horizontal' />)

		expect(container.querySelector('ul')?.className).not.toContain('flex-col')
		expect(container.querySelector('ul')?.className).toContain('items-center')
	})

	it('marks the longest matching link as the current page, and none when no link matches', () => {
		pathname = '/admin/payments/pay_1'

		const { rerender } = render(<NavLinks items={ITEMS} orientation='vertical' />)

		expect(screen.getByRole('link', { name: 'Payments' }).getAttribute('aria-current')).toBe('page')
		expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBeNull()

		pathname = '/invoices'
		rerender(<NavLinks items={ITEMS} orientation='vertical' />)

		expect(screen.queryByRole('link', { current: 'page' })).toBeNull()
	})

	it('treats a trailing slash as the same page', () => {
		pathname = '/admin/payments/'
		render(<NavLinks items={ITEMS} orientation='vertical' />)

		expect(screen.getByRole('link', { name: 'Payments' }).getAttribute('aria-current')).toBe('page')
	})

	it('renders an empty navigation without throwing when there are no items', () => {
		render(<NavLinks items={[]} orientation='horizontal' />)

		expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy()
		expect(screen.queryAllByRole('link')).toHaveLength(0)
	})

	it('carries the focus ring on every link', () => {
		render(<NavLinks items={ITEMS} orientation='vertical' />)

		for (const link of screen.getAllByRole('link'))
			expect(link.className).toContain('focus-visible:ring-2')
	})
})
