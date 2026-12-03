import { expect, it } from 'vitest'
import { noteSchema } from 'validations/notes'
import { zodFieldErrors } from './zodErrors'

it('keeps the first message for each field', () => {
	const result = noteSchema.safeParse({ title: '', content: 'x'.repeat(6000) })

	expect(result.success).toBe(false)

	if (!result.success)
		expect(zodFieldErrors(result.error)).toEqual({
			title: 'Title is required.',
			content: 'Content must be at most 5000 characters.',
		})
})
