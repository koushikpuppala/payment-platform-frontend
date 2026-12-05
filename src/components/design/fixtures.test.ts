// covers: AC-1, AC-11
import { expect, it } from 'vitest'
import { dark, light } from 'test/cssTokens'
import { SWATCHES } from './fixtures'

it('lists every colour token of globals.css once, in both modes', () => {
	const names = SWATCHES.map(swatch => swatch.token)

	expect(new Set(names).size).toBe(names.length)
	expect([...names].sort()).toEqual([...light.keys()].sort())
	expect([...names].sort()).toEqual([...dark.keys()].sort())
})

it('paints each swatch with the utility of its own token, written out in full', () => {
	for (const swatch of SWATCHES) expect(swatch.className).toBe(`bg-${swatch.token}`)
})
