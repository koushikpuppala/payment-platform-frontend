'use server'

import { revalidatePath } from 'next/cache'
import { NOTES_PATH } from 'constants/api'
import { ROUTES } from 'constants/routes'
import { apiFetch } from 'lib/apiClient'
import { pathId } from 'lib/apiPath'
import type { ApiResponse } from 'types/api'
import type { Note, NoteFormValues } from 'types/notes'
import { errorResponse } from 'utils/response'
import { noteIdSchema, noteSchema } from 'validations/notes'

export const updateNote = async (id: string, input: NoteFormValues): Promise<ApiResponse<Note>> => {
	const parsedId = noteIdSchema.safeParse(id)
	const parsed = noteSchema.safeParse(input)

	if (!parsedId.success || !parsed.success)
		return errorResponse((parsedId.error ?? parsed.error)?.issues[0]?.message)

	const response = await apiFetch<Note>(`${NOTES_PATH}/${pathId(parsedId.data)}`, {
		method: 'PATCH',
		body: JSON.stringify(parsed.data),
	})

	if (!response.error) revalidatePath(ROUTES.notes)

	return response
}
