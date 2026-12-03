/** A note as the API returns it. Dates arrive as ISO strings. */
export type Note = {
	id: string
	title: string
	content: string | null
	createdAt: string
	updatedAt: string
}

/** What the note form edits. Both fields are plain strings, as typed. */
export type NoteFormValues = {
	title: string
	content: string
}
