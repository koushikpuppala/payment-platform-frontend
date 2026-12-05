// covers: AC-2
import { describe, expect, it } from 'vitest'
import { blocks, colourTokens, dark, light, parseBlocks } from './cssTokens'

describe('parseBlocks', () => {
	it('returns each top level rule with its selector and body', () => {
		const result = parseBlocks('.a { color: red; }\n.b { margin: 0 }')

		expect(result).toEqual([
			{ selector: '.a', body: ' color: red; ' },
			{ selector: '.b', body: ' margin: 0 ' },
		])
	})

	it('removes whitespace from selectors and turns double quotes into single quotes', () => {
		const [rule] = parseBlocks(':root,\n[data-theme="light"] { --x: #fff; }')

		expect(rule?.selector).toBe(":root,[data-theme='light']")
	})

	it('ignores comments, and a statement before the first rule such as an import', () => {
		const [rule] = parseBlocks("/* note { */ @import 'tailwindcss';\n.a { color: red }")

		expect(rule?.selector).toBe('.a')
	})

	it('keeps an at rule whole, with its nested braces, as one block', () => {
		const result = parseBlocks(
			'@media (min-width: 1px) { .a { color: red } .b { color: blue } }\n.c { x: y }',
		)

		expect(result).toHaveLength(2)
		expect(result[0]?.selector).toBe('@media(min-width:1px)')
		expect(result[0]?.body).toContain('.b')
		expect(result[1]?.selector).toBe('.c')
	})

	it('returns nothing for an empty stylesheet', () => {
		expect(parseBlocks('')).toEqual([])
	})
})

describe('colourTokens', () => {
	it('keeps only declarations whose value is #RRGGBB, upper cased', () => {
		const tokens = colourTokens(
			'--a: #aabbcc; --b: 16px; --c: rgb(1 2 3); --d: #FFF; --e: #0f172a;',
		)

		expect([...tokens]).toEqual([
			['a', '#AABBCC'],
			['e', '#0F172A'],
		])
	})

	it('allows spaces around the colon and skips a shadow that holds a hex-like word', () => {
		const tokens = colourTokens(
			'--shadow-overlay: 0 8px 24px rgb(15 23 42 / 0.14);\n--ring  :  #4f46e5 ;',
		)

		expect([...tokens.keys()]).toEqual(['ring'])
	})
})

describe('the real stylesheet', () => {
	it('has a light and a dark block with the same 25 tokens', () => {
		expect(light.size).toBe(25)
		expect([...dark.keys()].sort()).toEqual([...light.keys()].sort())
	})

	it('has its blocks in a known order: the light block comes before the dark block', () => {
		const order = blocks.map(block => block.selector)

		expect(order.indexOf(":root,[data-theme='light']")).toBeLessThan(
			order.indexOf("[data-theme='dark']"),
		)
	})
})
