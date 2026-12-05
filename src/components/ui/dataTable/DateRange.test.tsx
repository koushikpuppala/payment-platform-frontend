// covers: AC-10
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { DateRange } from './DateRange'

it('shows two labelled date inputs holding the values it was given', async () => {
	render(<DateRange from='2026-12-01' to='2026-12-05' onChange={vi.fn()} />)

	expect((screen.getByLabelText('From') as HTMLInputElement).value).toBe('2026-12-01')
	expect((screen.getByLabelText('To') as HTMLInputElement).value).toBe('2026-12-05')
	expect(screen.getByLabelText('From').getAttribute('type')).toBe('date')
	await expectNoAxeViolations()
})

it('limits each input by the day beside the other, so a pair the backend would drop cannot be picked', () => {
	const { rerender } = render(<DateRange from='' to='' onChange={vi.fn()} />)

	expect(screen.getByLabelText('From').hasAttribute('max')).toBe(false)
	expect(screen.getByLabelText('To').hasAttribute('min')).toBe(false)

	rerender(<DateRange from='2026-12-01' to='2026-12-05' onChange={vi.fn()} />)

	expect(screen.getByLabelText('From').getAttribute('max')).toBe('2026-12-04')
	expect(screen.getByLabelText('To').getAttribute('min')).toBe('2026-12-02')
})

it('reports the new from together with the unchanged to, and the other way round', async () => {
	const onChange = vi.fn()

	render(<DateRange from='2026-12-01' to='2026-12-05' onChange={onChange} />)

	// A date input takes its whole value at once from the date picker, so the change event carries it.
	fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-11-20' } })
	expect(onChange).toHaveBeenLastCalledWith('2026-11-20', '2026-12-05')

	fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-09' } })
	expect(onChange).toHaveBeenLastCalledWith('2026-12-01', '2026-12-09')
})

it('reports an emptied input as an empty string', async () => {
	const onChange = vi.fn()

	render(<DateRange from='2026-12-01' to='2026-12-05' onChange={onChange} />)
	fireEvent.change(screen.getByLabelText('From'), { target: { value: '' } })

	expect(onChange).toHaveBeenCalledWith('', '2026-12-05')
})

it.each([
	['2026-12-31', '2027-01-01', 'a year end'],
	['2028-02-28', '2028-02-29', 'a leap day'],
	['2026-02-28', '2026-03-01', 'a month end in a normal February'],
])('limits To to the day after From %s, which is %s, across %s', (from, expectedMin) => {
	render(<DateRange from={from} to='' onChange={vi.fn()} />)

	expect(screen.getByLabelText('To').getAttribute('min')).toBe(expectedMin)
})

it('limits From to the day before To, across a year start', () => {
	render(<DateRange from='' to='2027-01-01' onChange={vi.fn()} />)

	expect(screen.getByLabelText('From').getAttribute('max')).toBe('2026-12-31')
})
