// covers: AC-8, AC-11
import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import { ShellRoute } from 'components/design/ShellRoute'
import { generateStaticParams } from './page'

vi.mock('next/navigation', () => ({
	usePathname: () => '/design/shells/customer',
	notFound: vi.fn(() => {
		throw new Error('NEXT_HTTP_ERROR_FALLBACK;404')
	}),
}))

beforeEach(() => {
	stubMatchMedia()
})

const draw = async (shell: string) =>
	render(await ShellRoute({ params: Promise.resolve({ shell }) }))

it('declares the four shells as static params', () => {
	expect(generateStaticParams()).toEqual([
		{ shell: 'customer' },
		{ shell: 'staff' },
		{ shell: 'admin' },
		{ shell: 'auth' },
	])
})

it.each(['customer', 'staff', 'admin', 'auth'])(
	'draws the %s shell full bleed with exactly one h1',
	async shell => {
		await draw(shell)

		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
		expect(screen.getByRole('main')).toBeTruthy()
		// No gallery header: the only theme switches are the shell's own (top bar and drawer are closed).
		expect(screen.queryByText('Design gallery')).toBeNull()
	},
)

it.each(['customer', 'staff', 'admin'])(
	'shows a status badge and an amount in the %s sample table',
	async shell => {
		await draw(shell)

		expect(screen.getAllByRole('row').length).toBeGreaterThan(3)
		expect(screen.getAllByText(/₹|\$/).length).toBeGreaterThan(0)
	},
)

it('marks the first nav item of the customer shell as current, so aria-current shows', async () => {
	await draw('customer')

	const marked = screen
		.getAllByRole('link')
		.filter(link => link.getAttribute('aria-current') === 'page')

	expect(marked.map(link => link.textContent)).toEqual(['Invoices'])
})

it('calls notFound() for any other value', async () => {
	await expect(draw('purple')).rejects.toThrow('404')
})
