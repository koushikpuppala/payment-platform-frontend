// covers: AC-8
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { IconName } from 'types/navigation'
import { NAV_ITEMS, SHELL_NAMES } from './navigation'
import { ROUTES } from './routes'

const ICONS: IconName[] = [
	'home',
	'invoices',
	'payments',
	'search',
	'dashboard',
	'gateways',
	'refunds',
	'audit',
	'users',
]

describe('the links of each shell', () => {
	it('match the routes table of the spec', () => {
		expect(
			Object.fromEntries(
				Object.entries(NAV_ITEMS).map(([shell, items]) => [shell, items.map(item => item.href)]),
			),
		).toEqual({
			customer: ['/invoices', '/account'],
			staff: ['/staff/payments', '/staff/jobs'],
			admin: ['/admin', '/admin/payments', '/admin/gateways'],
		})
	})

	it('take their addresses from ROUTES, so a path is written in one place', () => {
		const routes = Object.values(ROUTES) as string[]

		for (const items of Object.values(NAV_ITEMS)) {
			for (const item of items) expect(routes).toContain(item.href)
		}
	})

	it('each lead to a real page, so no link in the main nav is a 404', () => {
		// Route groups such as (customer) add a folder level that is not part of the address.
		const pageFor = (href: string): boolean => {
			const walk = (dir: string, segments: string[]): boolean => {
				if (segments.length === 0) return existsSync(join(dir, 'page.tsx'))

				const [head, ...rest] = segments as [string, ...string[]]
				const direct = join(dir, head)

				if (existsSync(direct) && walk(direct, rest)) return true

				return readGroups(dir).some(group => walk(group, segments))
			}

			return walk(join(process.cwd(), 'src/app'), href.split('/').filter(Boolean))
		}
		const readGroups = (dir: string): string[] =>
			readdirSync(dir, { withFileTypes: true })
				.filter(entry => entry.isDirectory() && /^\(.+\)$/.test(entry.name))
				.map(entry => join(dir, entry.name))

		for (const items of Object.values(NAV_ITEMS))
			for (const item of items) expect(pageFor(item.href), item.href).toBe(true)
	})

	it('have unique addresses and labels inside a shell, and a known icon name each', () => {
		for (const items of Object.values(NAV_ITEMS)) {
			expect(new Set(items.map(item => item.href)).size).toBe(items.length)
			expect(new Set(items.map(item => item.label)).size).toBe(items.length)

			for (const item of items) {
				expect(item.href.startsWith('/')).toBe(true)
				expect(ICONS).toContain(item.icon)
				expect(item.label.trim()).not.toBe('')
			}
		}
	})

	it('give the admin overview an address that is a prefix of its other pages, which the current item rule handles', () => {
		const hrefs = NAV_ITEMS.admin.map(item => item.href)

		expect(hrefs.filter(href => href !== '/admin').every(href => href.startsWith('/admin/'))).toBe(
			true,
		)
	})
})

it('lists the four shells in the order the gallery shows them', () => {
	expect([...SHELL_NAMES]).toEqual(['customer', 'staff', 'admin', 'auth'])
})
