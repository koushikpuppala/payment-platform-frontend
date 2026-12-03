import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { NoteForm } from './NoteForm'

it('shows an error and does not submit an empty title', async () => {
	const onSubmit = vi.fn()

	render(<NoteForm submitLabel='Add note' onSubmit={onSubmit} />)
	await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

	expect(screen.getByText('Title is required.')).toBeTruthy()
	expect(onSubmit).not.toHaveBeenCalled()
})

it('submits trimmed values and clears the form after it saved', async () => {
	const onSubmit = vi.fn().mockResolvedValue(true)

	render(<NoteForm submitLabel='Add note' onSubmit={onSubmit} />)
	await userEvent.type(screen.getByLabelText('Title'), '  Hello  ')
	await userEvent.type(screen.getByLabelText('Content'), 'World')
	await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

	expect(onSubmit).toHaveBeenCalledWith({ title: 'Hello', content: 'World' })
	expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('')
})

it('keeps what was typed when saving failed', async () => {
	render(<NoteForm submitLabel='Add note' onSubmit={vi.fn().mockResolvedValue(false)} />)
	await userEvent.type(screen.getByLabelText('Title'), 'Hello')
	await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

	expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('Hello')
})

it('clears an error as soon as the field is edited', async () => {
	render(<NoteForm submitLabel='Add note' onSubmit={vi.fn()} />)
	await userEvent.click(screen.getByRole('button', { name: 'Add note' }))
	await userEvent.type(screen.getByLabelText('Title'), 'H')

	expect(screen.queryByText('Title is required.')).toBeNull()
})
