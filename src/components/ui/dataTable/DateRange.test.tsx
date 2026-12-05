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

it('limits each input by the other, and leaves them open when empty', () => {
	const { rerender } = render(<DateRange from='' to='' onChange={vi.fn()} />)

	expect(screen.getByLabelText('From').hasAttribute('max')).toBe(false)
	expect(screen.getByLabelText('To').hasAttribute('min')).toBe(false)

	rerender(<DateRange from='2026-12-01' to='2026-12-05' onChange={vi.fn()} />)

	expect(screen.getByLabelText('From').getAttribute('max')).toBe('2026-12-05')
	expect(screen.getByLabelText('To').getAttribute('min')).toBe('2026-12-01')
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
