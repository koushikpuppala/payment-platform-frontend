// covers: spec 0006 child 0001 AC-2, AC-8
import { afterEach, expect, it, vi } from 'vitest'
import { INVOICE_ID } from 'test/invoiceFixtures'
import { getInvoice } from './getInvoice'

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))

afterEach(() => vi.unstubAllGlobals())

it('asks the backend for that one invoice', async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: { id: INVOICE_ID } })),
	)

	const result = await getInvoice(INVOICE_ID)
	const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

	expect(new URL(request.url).pathname).toBe(`/api/v1/invoices/${INVOICE_ID}`)
	expect(result).toMatchObject({ ok: true, result: { id: INVOICE_ID } })
})

it('answers NOT_FOUND for the backend 404', async () => {
	vi.stubGlobal(
		'fetch',
		vi
			.fn()
			.mockResolvedValue(
				Response.json({ code: 'NOT_FOUND', message: 'Invoice not found.' }, { status: 404 }),
			),
	)

	expect(await getInvoice(INVOICE_ID)).toMatchObject({ ok: false, code: 'NOT_FOUND' })
})

it('answers NOT_FOUND for an id that is not a uuid, without calling the backend', async () => {
	vi.stubGlobal('fetch', vi.fn())

	for (const bad of ['../users', 'abc', '', `${INVOICE_ID}/x`])
		expect(await getInvoice(bad)).toMatchObject({ ok: false, code: 'NOT_FOUND' })

	expect(fetch).not.toHaveBeenCalled()
})

it('answers NETWORK_ERROR when the backend cannot be reached', async () => {
	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))

	expect(await getInvoice(INVOICE_ID)).toMatchObject({ ok: false, code: 'NETWORK_ERROR' })
})
