'use server'

import { revalidatePath } from 'next/cache'
import { NOTES_PATH } from 'constants/api'
import { ROUTES } from 'constants/routes'
import { apiFetch } from 'lib/apiClient'
import { pathId } from 'lib/apiPath'
import type { ApiResponse } from 'types/api'
import { errorResponse } from 'utils/response'
import { noteIdSchema } from 'validations/notes'

export const deleteNote = async (id: string): Promise<ApiResponse> => {
	const parsedId = noteIdSchema.safeParse(id)

	if (!parsedId.success) return errorResponse(parsedId.error.issues[0]?.message)

	const response = await apiFetch(`${NOTES_PATH}/${pathId(parsedId.data)}`, { method: 'DELETE' })

	if (!response.error) revalidatePath(ROUTES.notes)

	return response
}
