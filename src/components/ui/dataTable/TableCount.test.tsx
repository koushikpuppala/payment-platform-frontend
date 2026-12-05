// covers: AC-10
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TableCount } from './TableCount'

const line = (text: string) =>
	screen.getByText((_, element) => element?.tagName === 'P' && element.textContent === text)

describe('TableCount', () => {
	it.each([
		[1, 20, 240, 'Showing 1–20 of 240 entries'],
		[2, 20, 240, 'Showing 21–40 of 240 entries'],
		[12, 20, 240, 'Showing 221–240 of 240 entries'],
		[3, 20, 47, 'Showing 41–47 of 47 entries'],
		[1, 20, 1, 'Showing 1–1 of 1 entries'],
		[1, 100, 47, 'Showing 1–47 of 47 entries'],
		[1, 20, 0, 'Showing 0 of 0 entries'],
	])('page %i with limit %i of %i rows reads: %s', (page, limit, total, expected) => {
		render(<TableCount page={page} limit={limit} totalCount={total} />)

		expect(line(expected)).toBeTruthy()
	})
})
