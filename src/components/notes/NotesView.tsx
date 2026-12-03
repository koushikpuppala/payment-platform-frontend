'use client'

import { createNote } from 'actions/notes/createNote'
import { deleteNote } from 'actions/notes/deleteNote'
import { updateNote } from 'actions/notes/updateNote'
import { useToast } from 'contexts/ToastContext'
import type { ApiResponse } from 'types/api'
import type { NotesViewProps } from 'types/components'
import type { NoteFormValues } from 'types/notes'
import { NoteForm } from './NoteForm'
import { NoteItem } from './NoteItem'

/**
 * The interactive part of the page. It receives the notes from the server component above it,
 * calls the server actions, and tells the user how it went with a toast.
 * After a successful action the server refreshes this page, and the new `notes` arrive as props.
 */
export const NotesView = ({ notes, error }: NotesViewProps) => {
	const { toast } = useToast()

	// Shows the backend's message and answers whether the action worked.
	const report = (response: ApiResponse): boolean => {
		toast(response.message, response.error ? 'error' : 'success')

		return !response.error
	}

	const handleCreate = async (values: NoteFormValues) => report(await createNote(values))

	const handleUpdate = async (id: string, values: NoteFormValues) =>
		report(await updateNote(id, values))

	const handleDelete = async (id: string) => {
		report(await deleteNote(id))
	}

	return (
		<div className='flex flex-col gap-8'>
			<section aria-labelledby='new-note' className='flex flex-col gap-3'>
				<h2 id='new-note' className='text-xl font-semibold'>
					New note
				</h2>
				<NoteForm submitLabel='Add note' onSubmit={handleCreate} />
			</section>

			<section aria-labelledby='all-notes' className='flex flex-col gap-3'>
				<h2 id='all-notes' className='text-xl font-semibold'>
					All notes
				</h2>
				{error ? (
					<p role='alert' className='rounded-md border border-red-600/60 p-3 text-sm text-red-600'>
						{error}
					</p>
				) : notes.length === 0 ? (
					<p className='text-sm text-foreground/70'>No notes yet. Add the first one above.</p>
				) : (
					<ul className='flex flex-col gap-3'>
						{notes.map(note => (
							<NoteItem key={note.id} note={note} onUpdate={handleUpdate} onDelete={handleDelete} />
						))}
					</ul>
				)}
			</section>
		</div>
	)
}
