// covers: AC-5, AC-16
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card'

const Sample = () => (
	<Card data-testid='card'>
		<CardHeader>
			<CardTitle>Invoice INV-2026-0042</CardTitle>
			<CardDescription>Due 20 Dec 2026</CardDescription>
		</CardHeader>
		<CardContent>Body</CardContent>
		<CardFooter>Footer</CardFooter>
	</Card>
)

it('composes a header, content and a footer', () => {
	render(<Sample />)

	expect(screen.getByRole('heading', { name: 'Invoice INV-2026-0042' })).toBeTruthy()
	expect(screen.getByText('Due 20 Dec 2026')).toBeTruthy()
	expect(screen.getByText('Body')).toBeTruthy()
	expect(screen.getByText('Footer')).toBeTruthy()
})

it('is flat: a hairline border, a card surface and no shadow, in both modes', () => {
	render(<Sample />)

	const classes = screen.getByTestId('card').className.split(' ')

	expect(classes).toContain('border')
	expect(classes).toContain('border-border')
	expect(classes).toContain('bg-card')
	expect(classes.some(name => name.includes('shadow'))).toBe(false)
	expect(classes).toContain('rounded-lg')
})

it('draws its title as an h3 unless told otherwise, so it never breaks the heading order', () => {
	render(
		<>
			<CardTitle>Default</CardTitle>
			<CardTitle as='h2'>Second level</CardTitle>
		</>,
	)

	expect(screen.getByRole('heading', { name: 'Default', level: 3 })).toBeTruthy()
	expect(screen.getByRole('heading', { name: 'Second level', level: 2 })).toBeTruthy()
})

it('takes its padding from the density variable', () => {
	render(<Sample />)

	expect(screen.getByText('Body').className).toContain('px-(--pad-card)')
	expect(screen.getByText('Footer').className).toContain('p-(--pad-card)')
})

it('lets a later class override an earlier one', () => {
	render(<Card data-testid='card' className='bg-muted' />)

	const classes = screen.getByTestId('card').className.split(' ')

	expect(classes).toContain('bg-muted')
	expect(classes).not.toContain('bg-card')
})

it('has no accessibility violations', async () => {
	render(
		<>
			<h2>Invoices</h2>
			<Sample />
		</>,
	)

	await expectNoAxeViolations()
})
