// covers: AC-10
import { expect, it } from 'vitest'
import { placeholderKeys } from './placeholderKeys'

it('gives the number of unique keys asked for', () => {
	const keys = placeholderKeys(5)

	expect(keys).toHaveLength(5)
	expect(new Set(keys).size).toBe(5)
})

it('gives none for zero or a negative count', () => {
	expect(placeholderKeys(0)).toEqual([])
	expect(placeholderKeys(-3)).toEqual([])
})
