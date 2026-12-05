import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const script = resolve(__dirname, '../../scripts/syncOpenapi.mjs')

let backend: string
let frontend: string

beforeEach(() => {
	backend = mkdtempSync(join(tmpdir(), 'sync-backend-'))
	frontend = mkdtempSync(join(tmpdir(), 'sync-frontend-'))
})

afterEach(() => {
	rmSync(backend, { recursive: true, force: true })
	rmSync(frontend, { recursive: true, force: true })
})

// Runs the script the way `pnpm api:sync` does: from the frontend folder, with BACKEND_REPO_PATH when it is set.
const run = (env: Record<string, string> = {}) =>
	spawnSync(process.execPath, [script], {
		cwd: frontend,
		env: { ...process.env, BACKEND_REPO_PATH: undefined, ...env },
		encoding: 'utf8',
	})

// covers: spec 0003 AC-8 (`pnpm api:sync` copies openapi.json from the backend checkout)
describe('scripts/syncOpenapi.mjs', () => {
	it('copies the backend openapi.json byte for byte into the frontend folder', () => {
		const document = '{\n\t"openapi": "3.0.0"\n}\n'
		writeFileSync(join(backend, 'openapi.json'), document)

		const result = run({ BACKEND_REPO_PATH: backend })

		expect(result.status).toBe(0)
		expect(readFileSync(join(frontend, 'openapi.json'), 'utf8')).toBe(document)
	})

	it('says which file it copied', () => {
		writeFileSync(join(backend, 'openapi.json'), '{}\n')

		expect(run({ BACKEND_REPO_PATH: backend }).stdout).toContain(join(backend, 'openapi.json'))
	})

	it('replaces an older copy that is already there', () => {
		writeFileSync(join(frontend, 'openapi.json'), '{"old":true}\n')
		writeFileSync(join(backend, 'openapi.json'), '{"new":true}\n')

		run({ BACKEND_REPO_PATH: backend })

		expect(readFileSync(join(frontend, 'openapi.json'), 'utf8')).toBe('{"new":true}\n')
	})

	it('fails with a message that names the folder and the fix when the backend has no openapi.json', () => {
		const result = run({ BACKEND_REPO_PATH: backend })

		expect(result.status).toBe(1)
		expect(result.stderr).toContain(backend)
		expect(result.stderr).toContain('pnpm openapi:generate')
		expect(result.stderr).toContain('BACKEND_REPO_PATH')
	})

	it('leaves the existing copy alone when it fails', () => {
		writeFileSync(join(frontend, 'openapi.json'), '{"keep":true}\n')

		run({ BACKEND_REPO_PATH: backend })

		expect(readFileSync(join(frontend, 'openapi.json'), 'utf8')).toBe('{"keep":true}\n')
	})

	it('fails when BACKEND_REPO_PATH points at a folder that does not exist', () => {
		const result = run({ BACKEND_REPO_PATH: join(backend, 'missing') })

		expect(result.status).toBe(1)
	})
})
