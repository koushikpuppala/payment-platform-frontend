// covers: AC-5, AC-6, AC-12
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { FOCUS_RING } from 'constants/styles'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Button } from './Button'
import { Spinner } from './Spinner'

it('renders a button of type button that calls onClick', async () => {
	const onClick = vi.fn()

	render(<Button onClick={onClick}>Pay now</Button>)

	const button = screen.getByRole('button', { name: 'Pay now' })

	expect(button.getAttribute('type')).toBe('button')
	await userEvent.click(button)
	expect(onClick).toHaveBeenCalledTimes(1)
	await expectNoAxeViolations()
})

it('carries the focus ring contract in every variant and size', () => {
	for (const variant of ['primary', 'secondary', 'ghost', 'danger'] as const) {
		for (const size of ['sm', 'md'] as const) {
			const { unmount } = render(
				<Button variant={variant} size={size}>
					{variant}
				</Button>,
			)
			const classes = screen.getByRole('button').className.split(' ')

			for (const name of FOCUS_RING.split(' ')) expect(classes).toContain(name)

			unmount()
		}
	}
})

it('uses a fixed 32px height for sm and the density height for md', () => {
	render(
		<>
			<Button size='sm'>Small</Button>
			<Button>Medium</Button>
		</>,
	)

	expect(screen.getByRole('button', { name: 'Small' }).className).toContain('h-8')
	expect(screen.getByRole('button', { name: 'Medium' }).className).toContain('h-(--control-h)')
})

it('puts every colour behind a token and every transition behind motion-safe', () => {
	render(<Button variant='danger'>Delete</Button>)

	const classes = screen.getByRole('button').className.split(' ')

	expect(classes).toContain('bg-danger')
	expect(classes).toContain('text-danger-foreground')
	expect(classes).toContain('motion-safe:transition-colors')
	expect(classes).not.toContain('transition')
})

it('lets a later class override an earlier conflicting one', () => {
	render(<Button className='px-8'>Wide</Button>)

	const classes = screen.getByRole('button').className.split(' ')

	expect(classes).toContain('px-8')
	expect(classes).not.toContain('px-4')
})

it('is composed with a Spinner for loading, and keeps its label', async () => {
	render(
		<Button disabled aria-busy='true'>
			<Spinner decorative />
			Saving
		</Button>,
	)

	const button = screen.getByRole('button', { name: 'Saving' })

	expect(button.hasAttribute('disabled')).toBe(true)
	expect(button.getAttribute('aria-busy')).toBe('true')
	expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
	await expectNoAxeViolations()
})

it('gives its look to a link with asChild and renders no button', () => {
	render(
		<Button asChild variant='secondary'>
			<a href='/invoices'>All invoices</a>
		</Button>,
	)

	const link = screen.getByRole('link', { name: 'All invoices' })

	expect(screen.queryByRole('button')).toBeNull()
	expect(link.getAttribute('href')).toBe('/invoices')
	expect(link.className).toContain('border-input')
})

it('does not draw a ring on its own, only on keyboard focus', () => {
	render(<Button>Pay</Button>)

	const classes = screen.getByRole('button').className.split(' ')

	expect(classes).not.toContain('ring-2')
	expect(classes).toContain('focus-visible:ring-2')
})
