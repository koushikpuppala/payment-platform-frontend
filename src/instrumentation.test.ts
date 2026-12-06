// @vitest-environment node
// covers: spec 0005 AC-23 (the start up check runs when the server starts, not at build, and stops the process)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { register } from './instrumentation'

const exit = vi.hoisted(() => vi.fn())

beforeEach(() => {
	vi.spyOn(process, 'exit').mockImplementation(exit as never)
	vi.spyOn(console, 'error').mockImplementation(() => undefined)
	exit.mockReset()
	vi.stubEnv('NEXT_RUNTIME', 'nodejs')
	vi.stubEnv('NEXT_PHASE', 'phase-production-server')
})
afterEach(() => {
	vi.unstubAllEnvs()
	vi.restoreAllMocks()
})

describe('register', () => {
	it('stops the process with exit code 1, and says why, when production has no proxy count', async () => {
		vi.stubEnv('NODE_ENV', 'production')
		vi.stubEnv('TRUSTED_PROXY_HOPS', undefined)

		await register()

		expect(exit).toHaveBeenCalledWith(1)
		expect(String(vi.mocked(console.error).mock.calls[0]?.[0])).toContain('Refusing to start')
		expect(String(vi.mocked(console.error).mock.calls[0]?.[0])).toContain('TRUSTED_PROXY_HOPS')
	})

	it('stops the process for a bad value in development too', async () => {
		vi.stubEnv('NODE_ENV', 'development')
		vi.stubEnv('TRUSTED_PROXY_HOPS', 'abc')

		await register()

		expect(exit).toHaveBeenCalledWith(1)
	})

	it('lets production start with an explicit count', async () => {
		vi.stubEnv('NODE_ENV', 'production')
		vi.stubEnv('TRUSTED_PROXY_HOPS', '0')
		vi.stubEnv('BACKEND_API_KEY', 'service-key')

		await register()

		expect(exit).not.toHaveBeenCalled()
	})

	it('checks nothing during next build, where the production settings are not there yet', async () => {
		vi.stubEnv('NODE_ENV', 'production')
		vi.stubEnv('NEXT_PHASE', 'phase-production-build')
		vi.stubEnv('TRUSTED_PROXY_HOPS', undefined)

		await register()

		expect(exit).not.toHaveBeenCalled()
	})

	it('checks nothing on the edge runtime', async () => {
		vi.stubEnv('NODE_ENV', 'production')
		vi.stubEnv('NEXT_RUNTIME', 'edge')
		vi.stubEnv('TRUSTED_PROXY_HOPS', undefined)

		await register()

		expect(exit).not.toHaveBeenCalled()
	})
})
