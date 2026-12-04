import { afterEach, expect, it, vi } from 'vitest'
import { getBackendHealth } from './getBackendHealth'

afterEach(() => vi.unstubAllGlobals())

it('asks the backend readiness route and returns its checks', async () => {
	const result = { status: 'ok', checks: { database: true, redis: true } }

	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ message: 'Service is ready.', result }),
		}),
	)

	expect(await getBackendHealth()).toEqual({ message: 'Service is ready.', result })
	expect(fetch).toHaveBeenCalledWith(
		expect.stringContaining('/api/health/ready'),
		expect.anything(),
	)
})

it('reports an error instead of throwing when the backend is down', async () => {
	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

	expect(await getBackendHealth()).toMatchObject({ error: true })
})
