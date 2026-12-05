// covers: AC-5, AC-6
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Tabs } from './Tabs'

const TABS = [
	{ id: 'attempts', label: 'Attempts', content: <p>Three attempts</p> },
	{ id: 'refunds', label: 'Refunds', content: <p>No refunds</p> },
	{ id: 'audit', label: 'Audit log', content: <p>Five events</p> },
]

it('shows a named tab list, the tabs, and the panel of the first tab', async () => {
	render(<Tabs label='Payment details' tabs={TABS} />)

	expect(screen.getByRole('tablist', { name: 'Payment details' })).toBeTruthy()
	expect(screen.getAllByRole('tab').map(tab => tab.textContent)).toEqual([
		'Attempts',
		'Refunds',
		'Audit log',
	])
	expect(screen.getByRole('tab', { name: 'Attempts' }).getAttribute('aria-selected')).toBe('true')
	expect(screen.getByRole('tabpanel').textContent).toBe('Three attempts')
	await expectNoAxeViolations()
})

it('moves between tabs with the arrow keys, and shows the panel of the tab it lands on', async () => {
	render(<Tabs label='Payment details' tabs={TABS} />)

	await userEvent.tab()
	expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Attempts' }))

	await userEvent.keyboard('{ArrowRight}')
	expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Refunds' }))
	expect(screen.getByRole('tabpanel').textContent).toBe('No refunds')

	await userEvent.keyboard('{ArrowRight}{ArrowRight}')
	expect(screen.getByRole('tab', { name: 'Attempts' }).getAttribute('aria-selected')).toBe('true')

	await userEvent.keyboard('{ArrowLeft}')
	expect(screen.getByRole('tabpanel').textContent).toBe('Five events')
})

it('opens a tab on click', async () => {
	render(<Tabs label='Payment details' tabs={TABS} />)

	await userEvent.click(screen.getByRole('tab', { name: 'Audit log' }))

	expect(screen.getByRole('tabpanel').textContent).toBe('Five events')
})

it('ties each tab to its panel', () => {
	render(<Tabs label='Payment details' tabs={TABS} />)

	const tab = screen.getByRole('tab', { name: 'Attempts' })
	const panel = screen.getByRole('tabpanel')

	expect(tab.getAttribute('aria-controls')).toBe(panel.id)
	expect(panel.getAttribute('aria-labelledby')).toBe(tab.id)
})
