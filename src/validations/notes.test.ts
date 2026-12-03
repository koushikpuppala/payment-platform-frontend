import { describe, expect, it } from 'vitest'
import { noteIdSchema, noteSchema } from './notes'

describe('noteSchema', () => {
	it('accepts a title with optional content and trims it', () => {
		expect(noteSchema.parse({ title: '  Hello  ', content: '' })).toEqual({
			title: 'Hello',
			content: '',
		})
	})

	it('rejects an empty or too long title', () => {
		expect(noteSchema.safeParse({ title: '   ', content: '' }).success).toBe(false)
		expect(noteSchema.safeParse({ title: 'x'.repeat(121), content: '' }).success).toBe(false)
	})
})

describe('noteIdSchema', () => {
	it('only accepts UUIDs', () => {
		expect(noteIdSchema.safeParse('00000000-0000-4000-8000-000000000000').success).toBe(true)
		expect(noteIdSchema.safeParse('../users').success).toBe(false)
	})
})
