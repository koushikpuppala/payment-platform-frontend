// covers: AC-6
import { describe, expect, it } from 'vitest'
import { FIELD_CONTROL, FIELD_HINT, FIELD_LABEL, FOCUS_RING, NAV_LINK } from './styles'

const classesOf = (value: string) => value.split(/\s+/)

describe('the focus ring contract', () => {
	it('is exactly the five classes of the spec: a ring with a 2px offset in the page colour, on keyboard focus only', () => {
		expect(classesOf(FOCUS_RING).sort()).toEqual(
			[
				'focus-visible:outline-hidden',
				'focus-visible:ring-2',
				'focus-visible:ring-ring',
				'focus-visible:ring-offset-2',
				'focus-visible:ring-offset-background',
			].sort(),
		)
	})

	it.each([
		['NAV_LINK', NAV_LINK],
		['FIELD_CONTROL', FIELD_CONTROL],
	])('is part of %s, so links and fields cannot lose their ring', (_, value) => {
		for (const name of classesOf(FOCUS_RING)) expect(classesOf(value)).toContain(name)
	})
})

describe('the shared look of fields and links', () => {
	it('draws a field with a visible input border, the card surface and an error border driven by data-invalid', () => {
		const classes = classesOf(FIELD_CONTROL)

		expect(classes).toContain('border-input')
		expect(classes).toContain('bg-card')
		expect(classes).toContain('data-invalid:border-danger')
		expect(classes).toContain('disabled:opacity-50')
	})

	it('marks the current link with aria-current, on the accent surface', () => {
		expect(classesOf(NAV_LINK)).toContain('aria-[current=page]:bg-accent')
	})

	it('uses only tokens and no palette colour or dark: variant', () => {
		for (const value of [FIELD_CONTROL, FIELD_LABEL, FIELD_HINT, NAV_LINK, FOCUS_RING]) {
			expect(value).not.toMatch(/dark:|#[0-9a-f]{3,8}\b|-(red|green|blue|slate|gray)-\d/)
		}
	})
})
