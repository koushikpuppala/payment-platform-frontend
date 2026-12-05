// Copies openapi.json from the backend checkout (spec 0003, AC-8). Run it after the backend contract changes,
// then run `pnpm api:generate` and commit both files.
import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const backend = resolve(process.env.BACKEND_REPO_PATH ?? '../payment-platform-backend')
const source = resolve(backend, 'openapi.json')

if (!existsSync(source)) {
	console.error(
		`No openapi.json in ${backend}. Run "pnpm openapi:generate" there, or set BACKEND_REPO_PATH.`,
	)
	process.exit(1)
}

copyFileSync(source, resolve('openapi.json'))
console.log(`Copied ${source}`)
