// covers: spec 0005 AC-23 (a bad proxy count stops the server at start, loudly)
import { describe, expect, it } from 'vitest'
import { startupProblems } from './startupChecks'

describe('startupProblems', () => {
	it.each([
		[
			'production with an explicit 0',
			{ NODE_ENV: 'production', TRUSTED_PROXY_HOPS: '0', BACKEND_API_KEY: 'k' },
		],
		[
			'production with 1',
			{ NODE_ENV: 'production', TRUSTED_PROXY_HOPS: '1', BACKEND_API_KEY: 'k' },
		],
		['development with nothing set (unset means 0 there)', { NODE_ENV: 'development' }],
		['a test run with nothing set', { NODE_ENV: 'test' }],
		['development with 2', { NODE_ENV: 'development', TRUSTED_PROXY_HOPS: '2' }],
	])('finds nothing wrong with %s', (_label, env) => {
		expect(startupProblems(env)).toEqual([])
	})

	it('refuses production with the proxy count not set, and says what to do', () => {
		const problems = startupProblems({ NODE_ENV: 'production', BACKEND_API_KEY: 'k' })

		expect(problems).toHaveLength(1)
		expect(problems[0]).toContain('TRUSTED_PROXY_HOPS is not set')
		expect(problems[0]).toContain('0 if none')
	})

	it.each(['abc', '-1', '1.5', '', ' ', '0x1', '1 '])(
		'refuses the value %j in every environment',
		value => {
			for (const NODE_ENV of ['production', 'development', 'test'])
				expect(
					startupProblems({ NODE_ENV, TRUSTED_PROXY_HOPS: value, BACKEND_API_KEY: 'k' }),
				).toHaveLength(1)
		},
	)

	it('names the bad value, which is not a secret, so the fix is obvious', () => {
		expect(startupProblems({ NODE_ENV: 'development', TRUSTED_PROXY_HOPS: 'abc' })[0]).toContain(
			'"abc"',
		)
	})

	it.each([undefined, '', '  '])('refuses production with BACKEND_API_KEY %j', key => {
		const problems = startupProblems({
			NODE_ENV: 'production',
			TRUSTED_PROXY_HOPS: '1',
			BACKEND_API_KEY: key,
		})

		expect(problems).toHaveLength(1)
		expect(problems[0]).toContain('BACKEND_API_KEY')
	})

	it('treats an empty value as set but wrong, not as unset', () => {
		expect(startupProblems({ NODE_ENV: 'development', TRUSTED_PROXY_HOPS: '' })).toHaveLength(1)
	})
})
