// covers: AC-5, AC-10
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { isValidElement, type ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Pagination, pageWindow } from './Pagination'

const href = (page: number) => `/payments?page=${page}`

it.each([
	[1, 1, [1]],
	[1, 3, [1, 2, 3]],
	[2, 5, [1, 2, 3, null, 5]],
	[5, 10, [1, null, 4, 5, 6, null, 10]],
	[10, 10, [1, null, 9, 10]],
	[1, 10, [1, 2, null, 10]],
	[6, 8, [1, null, 5, 6, 7, 8]],
])('shows page %i of %i as %j', (page, total, expected) => {
	expect(pageWindow(page, total)).toEqual(expected)
})

it('takes another name, so two on one page can be told apart', () => {
	render(<Pagination page={2} totalPages={5} buildHref={href} label='Payments pages' />)

	expect(screen.getByRole('navigation', { name: 'Payments pages' })).toBeTruthy()
})

it('renders nothing for a single page', () => {
	const { container } = render(<Pagination page={1} totalPages={1} buildHref={href} />)

	expect(container.innerHTML).toBe('')
})

it('is a navigation of real links, with the current page marked', async () => {
	render(<Pagination page={3} totalPages={10} buildHref={href} />)

	expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeTruthy()
	expect(screen.getByRole('link', { name: 'Page 4' }).getAttribute('href')).toBe('/payments?page=4')
	expect(screen.getByRole('link', { name: 'Page 3' }).getAttribute('aria-current')).toBe('page')
	expect(screen.getByRole('link', { name: 'Next page' }).getAttribute('href')).toBe(
		'/payments?page=4',
	)
	expect(screen.getByRole('link', { name: 'Previous page' }).getAttribute('href')).toBe(
		'/payments?page=2',
	)
	await expectNoAxeViolations()
})

it('dims previous on the first page and next on the last, as disabled buttons', () => {
	const { rerender } = render(<Pagination page={1} totalPages={4} buildHref={href} />)

	expect(
		(screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled,
	).toBe(true)
	expect(screen.getByRole('link', { name: 'Next page' })).toBeTruthy()

	rerender(<Pagination page={4} totalPages={4} buildHref={href} />)

	expect((screen.getByRole('button', { name: 'Next page' }) as HTMLButtonElement).disabled).toBe(
		true,
	)
	expect(screen.getByRole('link', { name: 'Previous page' })).toBeTruthy()
})

it('hides the gaps from screen readers', () => {
	render(<Pagination page={5} totalPages={10} buildHref={href} />)

	const gaps = screen.getAllByText('…')

	expect(gaps).toHaveLength(2)
	for (const gap of gaps) expect(gap.getAttribute('aria-hidden')).toBe('true')
})

it('hands a plain click to onNavigate and keeps the link for a modified click', async () => {
	const onNavigate = vi.fn()

	render(<Pagination page={1} totalPages={5} buildHref={href} onNavigate={onNavigate} />)

	await userEvent.click(screen.getByRole('link', { name: 'Page 2' }))
	expect(onNavigate).toHaveBeenCalledWith(2)

	onNavigate.mockClear()
	for (const modifier of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey']) {
		fireEvent.click(screen.getByRole('link', { name: 'Page 2' }), { [modifier]: true })
	}

	expect(onNavigate).not.toHaveBeenCalled()
})

it('carries the focus ring contract on its links', () => {
	render(<Pagination page={1} totalPages={3} buildHref={href} />)

	expect(screen.getByRole('link', { name: 'Page 2' }).className).toContain('focus-visible:ring-2')
})

// A server component can draw Pagination, but a function cannot cross from a server file to the
// `Link` client component. So without `onNavigate` no link may carry an event handler.
const collectProps = (node: ReactNode, found: Record<string, unknown>[] = []) => {
	if (Array.isArray(node)) {
		for (const child of node) collectProps(child, found)
	} else if (isValidElement<{ children?: ReactNode }>(node)) {
		found.push(node.props as Record<string, unknown>)
		collectProps(node.props.children, found)
	}

	return found
}

it('attaches no event handler to any link when it has no onNavigate, so a server component can draw it', () => {
	const tree = Pagination({ page: 2, totalPages: 9, buildHref: href })
	const handlers = collectProps(tree).filter(props => typeof props.onClick === 'function')

	expect(handlers).toEqual([])
})

it('attaches the handler to the links when it has onNavigate', () => {
	const tree = Pagination({ page: 2, totalPages: 9, buildHref: href, onNavigate: () => {} })
	const handlers = collectProps(tree).filter(props => typeof props.onClick === 'function')

	expect(handlers.length).toBeGreaterThan(3)
})
