// covers: AC-5
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { DateTime } from './DateTime'

it('wraps the date in a time element with the ISO value, shown in UTC', async () => {
	render(<DateTime iso='2026-12-03T12:11:31.633Z' />)

	const time = screen.getByText('Dec 3, 2026, 12:11 PM')

	expect(time.tagName).toBe('TIME')
	expect(time.getAttribute('datetime')).toBe('2026-12-03T12:11:31.633Z')
	expect(time.getAttribute('title')).toBe('Dec 3, 2026, 12:11 PM UTC')
	await expectNoAxeViolations()
})

it('shows UTC whatever time zone the machine has', () => {
	// 23:30 UTC on the 3rd is already the 4th in India. The text must stay on the 3rd.
	render(<DateTime iso='2026-12-03T23:30:00.000Z' />)

	expect(screen.getByText('Dec 3, 2026, 11:30 PM')).toBeTruthy()
})

it('shows a value that is not a date as it came, without throwing', () => {
	render(<DateTime iso='not a date' />)

	expect(screen.getByText('not a date').tagName).toBe('SPAN')
})
