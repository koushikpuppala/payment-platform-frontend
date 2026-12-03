import { NOTES_PATH } from 'constants/api'
import { apiFetch } from 'lib/apiClient'
import type { ApiResponse } from 'types/api'
import type { Note } from 'types/notes'

/** Loads the newest notes. Called from a server component, so it runs on the server only. */
export const getNotes = (): Promise<ApiResponse<Note[]>> =>
	apiFetch<Note[]>(`${NOTES_PATH}?limit=50`)
