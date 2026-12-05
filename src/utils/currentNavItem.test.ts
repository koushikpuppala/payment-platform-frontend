// covers: AC-8
import { expect, it } from 'vitest'
import type { NavItem } from 'types/navigation'
import { currentNavItem } from './currentNavItem'

const ITEMS: NavItem[] = [
	{ label: 'Overview', href: '/admin', icon: 'dashboard' },
	{ label: 'Payments', href: '/admin/payments', icon: 'payments' },
	{ label: 'Gateways', href: '/admin/gateways', icon: 'gateways' },
]

it('matches the item whose href is the path', () => {
	expect(currentNavItem(ITEMS, '/admin/gateways')?.label).toBe('Gateways')
})

it('matches a page below an item, so a detail page keeps its section marked', () => {
	expect(currentNavItem(ITEMS, '/admin/payments/pay_123')?.label).toBe('Payments')
})

it('picks the longest match, so the overview is not marked beside Payments', () => {
	expect(currentNavItem(ITEMS, '/admin/payments')?.label).toBe('Payments')
	expect(currentNavItem(ITEMS, '/admin')?.label).toBe('Overview')
})

it('does not match a path that only starts with the same letters', () => {
	expect(currentNavItem(ITEMS, '/administrators')).toBeUndefined()
	expect(currentNavItem(ITEMS, '/admin-tools')).toBeUndefined()
})

it('returns nothing when no item matches', () => {
	expect(currentNavItem(ITEMS, '/invoices')).toBeUndefined()
	expect(currentNavItem([], '/admin')).toBeUndefined()
})
