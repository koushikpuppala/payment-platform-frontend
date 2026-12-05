// covers: AC-5, AC-11
import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ToastProvider } from 'contexts/ToastContext'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { stubMatchMedia } from 'test/stubMatchMedia'
import { ComponentSheet } from './ComponentSheet'

stubMatchMedia()

// The sheet is an async server component, so call it and render the element it returns.
const draw = async (params: Record<string, string | string[] | undefined>) =>
	render(
		<ToastProvider>
			{await ComponentSheet({ searchParams: Promise.resolve(params) })}
		</ToastProvider>,
	)

const panels = (container: HTMLElement) =>
	[...container.querySelectorAll('[data-theme]')].map(node => node.getAttribute('data-theme'))

it('draws every section twice, once in a light panel and once in a dark panel', async () => {
	const { container } = await draw({})

	expect(panels(container)).toEqual(['light', 'dark'])

	for (const panel of container.querySelectorAll<HTMLElement>('[data-theme]')) {
		for (const section of [
			'Colour tokens',
			'Type',
			'Money and dates',
			'Depth',
			'Buttons',
			'Text fields',
			'Badges',
			'Status badges',
			'Selection controls',
			'Overlays and tabs',
			'Alerts',
			'Loading, empty and error',
			'Page header, table and pagination',
			'Card',
			'Feedback',
			'Theme switch',
		]) {
			expect(within(panel).getByRole('heading', { name: section })).toBeTruthy()
		}
	}
})

it('keeps one h1 on the page, because the panels use h2', async () => {
	await draw({})

	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Design gallery')
	expect(screen.getAllByRole('heading', { level: 2, name: 'Component sheet' })).toHaveLength(2)
})

it('says that overlays follow the live theme, not their panel', async () => {
	await draw({})

	expect(
		screen.getByText(/Dialogs, menus, tooltips and toasts open on the page itself/),
	).toBeTruthy()
})

it.each(['light', 'dark'] as const)(
	'draws one full width sheet and nothing else for ?mode=%s',
	async mode => {
		const { container } = await draw({ mode })

		expect(panels(container)).toEqual([mode])
		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
		expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Component sheet')
		expect(screen.queryByText('Design gallery')).toBeNull()
	},
)

it('ignores a mode it does not know', async () => {
	const { container } = await draw({ mode: 'purple' })

	expect(panels(container)).toEqual(['light', 'dark'])
})

it('shows one live theme switch per panel and one in the header', async () => {
	await draw({})

	expect(screen.getAllByRole('radiogroup', { name: 'Colour theme' })).toHaveLength(3)
})

it('has no accessibility violations in the single sheet or the gallery', async () => {
	await draw({ mode: 'dark' })
	await expectNoAxeViolations()
})

it('has no accessibility violations with both panels on one page', async () => {
	await draw({})
	await expectNoAxeViolations()
})
