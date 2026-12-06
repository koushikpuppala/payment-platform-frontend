// covers: spec 0005 AC-17 (no access or refresh token reaches browser code: only server files touch the session)
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(process.cwd(), 'src')

const files = (dir: string): string[] =>
	readdirSync(dir).flatMap(name => {
		const path = join(dir, name)

		return statSync(path).isDirectory() ? files(path) : [path]
	})

const sources = files(SRC)
	.filter(
		path =>
			/\.tsx?$/.test(path) && !/\.test\./.test(path) && !path.endsWith('openapi.generated.ts'),
	)
	.map(path => ({ path: relative(SRC, path), text: readFileSync(path, 'utf8') }))

const isClient = (text: string) => /^\s*(['"])use client\1/.test(text)

describe('where the session lives', () => {
	it('keeps every client component away from the cookie and token code', () => {
		const forbidden =
			/lib\/session|lib\/apiClient|lib\/refreshSession|lib\/rawBackendFetch|next\/headers|pp_access|pp_refresh|ACCESS_COOKIE|REFRESH_COOKIE/

		for (const { path, text } of sources.filter(file => isClient(file.text)))
			expect(text, path).not.toMatch(forbidden)
	})

	it('reads the cookie names only in the files that own them', () => {
		const owners = new Set([
			'constants/auth.ts',
			'lib/session.ts',
			'lib/apiClient.ts',
			'actions/auth/getCurrentUser.ts',
			'proxy.ts',
		])
		const readers = sources
			.filter(file => /ACCESS_COOKIE|REFRESH_COOKIE|pp_access|pp_refresh/.test(file.text))
			.map(file => file.path)
			.filter(path => !owners.has(path))

		expect(readers).toEqual([])
	})

	it('never gives a token a NEXT_PUBLIC name or puts one in a component prop type', () => {
		for (const { path, text } of sources) {
			expect(text, path).not.toMatch(/NEXT_PUBLIC_[A-Z_]*(TOKEN|SECRET|KEY)/)
		}

		const componentTypes = readFileSync(join(SRC, 'types/components.ts'), 'utf8')

		expect(componentTypes).not.toMatch(/accessToken|refreshToken|SessionTokens/)
	})

	it('has no server action that returns a token: the form state type has no token field', () => {
		const state = readFileSync(join(SRC, 'types/auth.ts'), 'utf8')
		const form = /export type AuthFormState = \{[\s\S]*?\n\}/.exec(state)?.[0] ?? ''

		// Comments aside: no token field, and no field that could hold the password itself. A message under the
		// password field (`fieldErrors.password`) is fine, so the check is on the top level keys only.
		const code = form.replace(/\/\*[\s\S]*?\*\//g, '')

		expect(form).not.toBe('')
		expect(code).not.toMatch(/token/i)
		expect(code).not.toMatch(/^\s*password\??:/m)
	})

	it('writes no log line that includes a token or a password', () => {
		for (const { path, text } of sources) {
			const logs = text.match(/console\.(log|error|warn|info)\([^)]*\)/g) ?? []

			for (const call of logs) expect(call, path).not.toMatch(/token|password|refresh|cookie/i)
		}
	})
})
