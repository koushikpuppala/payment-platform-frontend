import { z } from 'zod'
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX } from 'constants/notes'

/**
 * The rules for a note. The form checks them in the browser for quick feedback, and the server actions
 * check them again, because anything sent from a browser can be changed.
 */
export const noteSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, 'Title is required.')
		.max(NOTE_TITLE_MAX, `Title must be at most ${NOTE_TITLE_MAX} characters.`),
	content: z
		.string()
		.trim()
		.max(NOTE_CONTENT_MAX, `Content must be at most ${NOTE_CONTENT_MAX} characters.`),
})

export const noteIdSchema = z.uuid('Invalid note id.')
