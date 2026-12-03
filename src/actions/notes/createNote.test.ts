import { beforeEach, expect, it, vi } from 'vitest'
import { createNote } from './createNote'

const revalidatePath = vi.fn()

vi.mock('next/cache', () => ({ revalidatePath: (path: string) => revalidatePath(path) }))

beforeEach(() => {
	revalidatePath.mockClear()
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ message: 'Note created successfully.', result: { id: 'a' } }),
		}),
	)
})

it('sends valid input to the API and refreshes the notes page', async () => {
	const response = await createNote({ title: 'Hello', content: '' })

	expect(response.error).toBeUndefined()
	expect(fetch).toHaveBeenCalledWith(
		expect.stringContaining('/api/v1/notes'),
		expect.objectContaining({ method: 'POST' }),
	)
	expect(revalidatePath).toHaveBeenCalledWith('/notes')
})

it('rejects invalid input without calling the API', async () => {
	const response = await createNote({ title: '', content: '' })

	expect(response).toEqual({ message: 'Title is required.', error: true })
	expect(fetch).not.toHaveBeenCalled()
	expect(revalidatePath).not.toHaveBeenCalled()
})

it('does not refresh the page when the API refuses', async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue({ ok: false, json: async () => ({ message: 'Nope.', error: true }) }),
	)

	expect((await createNote({ title: 'Hello', content: '' })).error).toBe(true)
	expect(revalidatePath).not.toHaveBeenCalled()
})
