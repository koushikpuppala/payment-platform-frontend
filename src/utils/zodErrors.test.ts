import { expect, it } from 'vitest'
import { z } from 'zod'
import { zodFieldErrors } from './zodErrors'

const schema = z.object({
	title: z.string().min(1, 'Title is required.'),
	content: z.string().max(10, 'Content must be at most 10 characters.'),
})

it('keeps the first message for each field', () => {
	const result = schema.safeParse({ title: '', content: 'x'.repeat(20) })

	expect(result.success).toBe(false)

	if (!result.success)
		expect(zodFieldErrors(result.error)).toEqual({
			title: 'Title is required.',
			content: 'Content must be at most 10 characters.',
		})
})

it('keeps only the first message when a field has several problems', () => {
	const result = z
		.object({ title: z.string().min(3, 'Too short.').regex(/^a/, 'Start with a.') })
		.safeParse({ title: 'x' })

	expect(result.success).toBe(false)

	if (!result.success) expect(zodFieldErrors(result.error)).toEqual({ title: 'Too short.' })
})
