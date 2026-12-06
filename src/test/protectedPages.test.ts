// covers: spec 0005 AC-19 (every page in a protected area checks the user, and the scan cannot pass by finding nothing)
import { describe, expect, it } from 'vitest'
import { protectedPages, urlOfPage } from './protectedPages'

describe('urlOfPage', () => {
	it.each([
		['page.tsx', '/'],
		['(auth)/sign-in/page.tsx', '/sign-in'],
		['(customer)/invoices/page.tsx', '/invoices'],
		['(customer)/invoices/[id]/page.tsx', '/invoices/[id]'],
		['(staff)/staff/payments/page.tsx', '/staff/payments'],
		['(admin)/admin/page.tsx', '/admin'],
		['(admin)/(deep)/admin/gateways/page.tsx', '/admin/gateways'],
		['@modal/(.)photo/page.tsx', '/photo'],
		['(shop)/(..)cart/page.tsx', '/cart'],
		['design/shells/[shell]/page.tsx', '/design/shells/[shell]'],
		['(customer)\\invoices\\page.tsx', '/invoices'],
	])('turns %s into %s', (file, url) => {
		expect(urlOfPage(file)).toBe(url)
	})
})

describe('the protected pages found under src/app', () => {
	const pages = protectedPages()

	it('finds the protected pages by their URL, so a scan over them cannot pass by finding nothing', () => {
		expect(pages.map(page => page.url).sort()).toEqual([
			'/admin',
			'/invoices',
			'/invoices/[id]',
			'/payments/[id]',
			'/staff/payments',
		])
	})

	it('leaves out the pages a signed out visitor must reach', () => {
		for (const open of ['/', '/sign-in', '/register', '/design'])
			expect(pages.map(page => page.url)).not.toContain(open)
	})
})

describe('every protected page', () => {
	const pages = protectedPages()

	it.each(pages.map(page => [page.url, page] as const))(
		'%s imports and awaits requireUser as its first step',
		(_url, page) => {
			expect(page.source, page.file).toMatch(
				/import \{ requireUser \} from 'actions\/auth\/requireUser'/,
			)
			expect(page.source, page.file).toMatch(/await requireUser\(\)/)

			// The first `await` in the file is the check: nothing is read or fetched before it.
			const firstAwait = /\bawait\s+([A-Za-z_]\w*)\s*\(/.exec(page.source)

			expect(firstAwait?.[1], page.file).toBe('requireUser')
		},
	)

	it.each(pages.map(page => [page.url, page] as const))(
		'%s draws the retry state when the session cannot be read',
		(_url, page) => {
			expect(page.source, page.file).toMatch(/if \(!user\) return <SessionUnavailable \/>/)
		},
	)
})

describe('the layouts of the protected areas', () => {
	it.each(['(customer)', '(staff)', '(admin)'])(
		'%s keeps a bare Suspense boundary and checks no one',
		async group => {
			const { readFileSync } = await import('node:fs')
			// Comments are taken out first: they are allowed to name what the layout does not do.
			const source = readFileSync(`${process.cwd()}/src/app/${group}/layout.tsx`, 'utf8').replace(
				/\{\/\*[\s\S]*?\*\/\}/g,
				'',
			)

			expect(source).toMatch(/<Suspense fallback=\{<Spinner label='Checking your session' \/>\}>/)
			expect(source).not.toMatch(/requireUser|getCurrentUser|redirect\(|SessionGate/)
		},
	)
})
