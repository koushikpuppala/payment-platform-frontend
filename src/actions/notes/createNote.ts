'use server'

import { revalidatePath } from 'next/cache'
import { NOTES_PATH } from 'constants/api'
import { ROUTES } from 'constants/routes'
import { apiFetch } from 'lib/apiClient'
import type { ApiResponse } from 'types/api'
import type { Note, NoteFormValues } from 'types/notes'
import { errorResponse } from 'utils/response'
import { noteSchema } from 'validations/notes'

/**
 * A server action: runs on the server when the browser calls it. The pattern, used by all three actions:
 * 1. validate the input again, 2. call the backend, 3. refresh the page data if it worked.
 */
export const createNote = async (input: NoteFormValues): Promise<ApiResponse<Note>> => {
	const parsed = noteSchema.safeParse(input)

	if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message)

	const response = await apiFetch<Note>(NOTES_PATH, {
		method: 'POST',
		body: JSON.stringify(parsed.data),
	})

	if (!response.error) revalidatePath(ROUTES.notes)

	return response
}
