import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { CssBlock } from 'types/cssTokens'

// Biome puts each selector of a list on its own line and may change the quote style, so
// selectors are compared with whitespace removed and single quotes.
const normalise = (selector: string) => selector.replace(/\s+/g, '').replace(/"/g, "'")

export const parseBlocks = (source: string): CssBlock[] => {
	const clean = source.replace(/\/\*[\s\S]*?\*\//g, '')
	const blocks: CssBlock[] = []
	let depth = 0
	let start = 0
	let bodyStart = 0
	let selector = ''

	for (let index = 0; index < clean.length; index++) {
		if (clean[index] === '{') {
			if (depth === 0) {
				selector = normalise((clean.slice(start, index).split(';').pop() ?? '').trim())
				bodyStart = index + 1
			}

			depth++
		} else if (clean[index] === '}') {
			depth--

			if (depth === 0) {
				blocks.push({ selector, body: clean.slice(bodyStart, index) })
				start = index + 1
			}
		}
	}

	return blocks
}

// A declaration is a colour token when its value is #RRGGBB.
export const colourTokens = (body: string) =>
	new Map(
		[...body.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)].map(
			match => [match[1], match[2].toUpperCase()] as const,
		),
	)

export const LIGHT_SELECTOR = ":root,[data-theme='light']"
export const DARK_SELECTOR = "[data-theme='dark']"

const css = readFileSync(join(process.cwd(), 'src/styles/globals.css'), 'utf8')

export const blocks = parseBlocks(css)
export const lightBlocks = blocks.filter(block => block.selector === LIGHT_SELECTOR)
export const darkBlocks = blocks.filter(block => block.selector === DARK_SELECTOR)
/** Colour token name to #RRGGBB (upper case), per mode, read from the real `globals.css`. */
export const light = colourTokens(lightBlocks[0]?.body ?? '')
export const dark = colourTokens(darkBlocks[0]?.body ?? '')
