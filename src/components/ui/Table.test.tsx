// covers: AC-5, AC-9
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './Table'

const Sample = () => (
	<Table aria-label='Payments'>
		<TableHeader>
			<TableRow>
				<TableHead>Reference</TableHead>
				<TableHead className='text-right'>Amount</TableHead>
			</TableRow>
		</TableHeader>
		<TableBody>
			<TableRow>
				<TableCell>pay_123</TableCell>
				<TableCell className='text-right'>₹10.00</TableCell>
			</TableRow>
		</TableBody>
	</Table>
)

it('is a semantic table with column headers and a body row', async () => {
	render(<Sample />)

	expect(screen.getByRole('table', { name: 'Payments' })).toBeTruthy()
	expect(screen.getAllByRole('columnheader').map(header => header.textContent)).toEqual([
		'Reference',
		'Amount',
	])
	expect(screen.getByRole('cell', { name: 'pay_123' })).toBeTruthy()
	await expectNoAxeViolations()
})

it('labels each header as a column (scope)', () => {
	render(<Sample />)

	for (const header of screen.getAllByRole('columnheader')) {
		expect(header.getAttribute('scope')).toBe('col')
	}
})

it('takes the row height from the density, with no vertical padding in the cells', () => {
	render(<Sample />)

	const row = screen.getByRole('cell', { name: 'pay_123' }).parentElement
	const cell = screen.getByRole('cell', { name: 'pay_123' })

	expect(row?.className).toContain('h-(--row-h)')
	expect(cell.className).toContain('py-0')
	expect(cell.className).toContain('align-middle')
})

it('keeps the header on top of a scrolling table, on the muted surface', () => {
	render(<Sample />)

	const classes = screen.getByRole('columnheader', { name: 'Reference' }).className.split(' ')

	expect(classes).toContain('sticky')
	expect(classes).toContain('top-0')
	expect(classes).toContain('bg-muted')
})

it('sits on the card surface with a hairline border, flat', () => {
	const { container } = render(<Sample />)
	const classes = (container.firstElementChild?.className ?? '').split(' ')

	expect(classes).toContain('bg-card')
	expect(classes).toContain('border-border')
	expect(classes.some(name => name.includes('shadow'))).toBe(false)
})

it('lets a cell align its content', () => {
	render(<Sample />)

	expect(screen.getByRole('cell', { name: '₹10.00' }).className).toContain('text-right')
})
