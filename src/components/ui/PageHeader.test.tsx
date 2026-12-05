// covers: AC-5
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { PageHeader } from './PageHeader'

it('has one h1 with the title, a line of context and the actions', async () => {
	render(
		<PageHeader
			title='Payments'
			description='Search every payment.'
			actions={<button type='button'>Export</button>}
		/>,
	)

	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getByRole('heading', { name: 'Payments', level: 1 })).toBeTruthy()
	expect(screen.getByText('Search every payment.')).toBeTruthy()
	expect(screen.getByRole('button', { name: 'Export' })).toBeTruthy()
	await expectNoAxeViolations()
})

it('draws an h2 inside a panel, so the page keeps its one h1', () => {
	render(<PageHeader title='Payments' as='h2' />)

	expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
	expect(screen.getByRole('heading', { name: 'Payments', level: 2 })).toBeTruthy()
})

it('shows breadcrumbs, links for the parents and aria-current for this page', async () => {
	render(
		<PageHeader
			title='Payment pay_123'
			breadcrumbs={[{ label: 'Payments', href: '/staff/payments' }, { label: 'pay_123' }]}
		/>,
	)

	const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })

	expect(screen.getByRole('link', { name: 'Payments' }).getAttribute('href')).toBe(
		'/staff/payments',
	)
	expect(nav.querySelector('[aria-current=page]')?.textContent).toBe('pay_123')
	await expectNoAxeViolations()
})

it('takes another name for the breadcrumbs, so two on one page can be told apart', () => {
	render(
		<PageHeader
			title='Payments'
			breadcrumbLabel='Breadcrumb (dark mode)'
			breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Payments' }]}
		/>,
	)

	expect(screen.getByRole('navigation', { name: 'Breadcrumb (dark mode)' })).toBeTruthy()
})

it('has no breadcrumb navigation when there are none', () => {
	render(<PageHeader title='Payments' breadcrumbs={[]} />)

	expect(screen.queryByRole('navigation')).toBeNull()
})
