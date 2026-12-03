import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { ToastProvider } from 'contexts/ToastContext'
import type { Note } from 'types/notes'
import { NotesView } from './NotesView'

const createNote = vi.fn()
const deleteNote = vi.fn()

vi.mock('actions/notes/createNote', () => ({
	createNote: (values: unknown) => createNote(values),
}))
vi.mock('actions/notes/updateNote', () => ({ updateNote: vi.fn() }))
vi.mock('actions/notes/deleteNote', () => ({ deleteNote: (id: string) => deleteNote(id) }))

const note: Note = {
	id: 'n1',
	title: 'First note',
	content: 'Body',
	createdAt: '2026-12-03T12:00:00.000Z',
	updatedAt: '2026-12-03T12:00:00.000Z',
}

const setup = (props: { notes: Note[]; error?: string }) =>
	render(
		<ToastProvider>
			<NotesView {...props} />
		</ToastProvider>,
	)

it('lists notes', () => {
	setup({ notes: [note] })

	expect(screen.getByRole('heading', { name: 'First note' })).toBeTruthy()
})

it('says so when there are no notes, and shows an API error instead of an empty list', () => {
	const { unmount } = setup({ notes: [] })

	expect(screen.getByText(/No notes yet/)).toBeTruthy()

	unmount()
	setup({ notes: [], error: 'Could not reach the API.' })

	expect(screen.getByRole('alert').textContent).toBe('Could not reach the API.')
})

it('creates a note through the server action and shows the backend message', async () => {
	createNote.mockResolvedValue({ message: 'Note created successfully.' })
	setup({ notes: [] })

	await userEvent.type(screen.getByLabelText('Title'), 'New')
	await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

	expect(createNote).toHaveBeenCalledWith({ title: 'New', content: '' })
	expect(await screen.findByText('Note created successfully.')).toBeTruthy()
})

it('shows an error message when the action fails', async () => {
	deleteNote.mockResolvedValue({ message: 'Note not found.', error: true })
	setup({ notes: [note] })

	await userEvent.click(screen.getByRole('button', { name: 'Delete' }))

	expect(deleteNote).toHaveBeenCalledWith('n1')
	expect(await screen.findByText('Note not found.')).toBeTruthy()
})
