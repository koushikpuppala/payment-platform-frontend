import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apiFetch } from './apiClient'

const respond = (body: unknown, ok = true) =>
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => body }))

beforeEach(() => vi.unstubAllGlobals())
afterEach(() => vi.unstubAllGlobals())

it('returns the body when the API answers well', async () => {
	respond({ message: 'ok', result: [1] })

	expect(await apiFetch('/api/v1/invoices')).toEqual({ message: 'ok', result: [1] })
})

it('turns an error response into an error ApiResponse', async () => {
	respond({ message: 'Invoice not found.', error: true }, false)

	expect(await apiFetch('/api/v1/invoices/x')).toEqual({
		message: 'Invoice not found.',
		error: true,
	})
})

it('does not throw when the API cannot be reached', async () => {
	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

	expect(await apiFetch('/api/v1/invoices')).toEqual({
		message: 'Could not reach the API. Is the backend running?',
		error: true,
	})
})

it('always asks the backend and sends JSON', async () => {
	respond({ message: 'ok' })
	await apiFetch('/x', { method: 'POST', body: '{}' })

	expect(fetch).toHaveBeenCalledWith(
		expect.stringContaining('/x'),
		expect.objectContaining({
			cache: 'no-store',
			method: 'POST',
			headers: expect.objectContaining({ 'content-type': 'application/json' }),
		}),
	)
})
