// covers: AC-10, AC-11, AC-14
import { render, screen, within } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { stubMatchMedia } from 'test/stubMatchMedia'
import { TableDemo } from './TableDemo'

let query = ''

vi.mock('next/navigation', () => ({
	useRouter: () => ({ replace: vi.fn() }),
	usePathname: () => '/design/table',
	useSearchParams: () => new URLSearchParams(query),
}))

beforeEach(() => {
	stubMatchMedia()
	query = ''
})

const draw = async (params: Record<string, string>) => {
	query = new URLSearchParams(params).toString()

	return render(await TableDemo({ searchParams: Promise.resolve(params) }))
}

it('has one h1, breadcrumbs back to the gallery and a live theme switch', async () => {
	await draw({})

	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getByRole('link', { name: 'Gallery' }).getAttribute('href')).toBe('/design')
	expect(screen.getByRole('radiogroup', { name: 'Colour theme' })).toBeTruthy()
})

it('shows the first page of the fixture payments with the total', async () => {
	await draw({})

	const table = screen.getByRole('table', { name: 'Payments' })

	expect(within(table).getAllByRole('row')).toHaveLength(21)
	expect(
		screen.getByText(
			(_, el) => el?.tagName === 'P' && el.textContent === 'Showing 1–20 of 47 entries',
		),
	).toBeTruthy()
})

it('answers the address: a status filter, a sort and a page', async () => {
	await draw({ status: 'failed', sort: '-amount', page: '1' })

	const table = screen.getByRole('table', { name: 'Payments' })

	expect(within(table).getAllByText('Failed').length).toBeGreaterThan(0)
	expect(within(table).queryByText('Paid')).toBeNull()
	expect(
		within(table)
			.getByRole('columnheader', { name: /Amount/ })
			.getAttribute('aria-sort'),
	).toBe('descending')
})

it('shows the past the end state for a page the list does not have', async () => {
	await draw({ page: '9' })

	expect(screen.getByText('This page is past the end')).toBeTruthy()
})

it('has no accessibility violations', async () => {
	await draw({ sort: 'customer' })
	await expectNoAxeViolations()
})
