import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import type { ProtectedPage } from 'types/protectedPages'
import { isProtectedPath } from 'utils/isProtectedPath'

const APP = join(process.cwd(), 'src', 'app')

/**
 * The URL a page file serves: route groups `(name)` and slots `@name` add nothing to the address, an intercepting
 * route marker (`(.)`, `(..)`, `(...)`) is dropped but its name stays, and dynamic segments (`[id]`) stay as they
 * are. `app/(customer)/invoices/page.tsx` is `/invoices`.
 */
export const urlOfPage = (pagePath: string): string => {
	const segments = pagePath
		.split(/[\\/]/)
		.slice(0, -1)
		.map(segment => segment.replace(/^(\(\.{1,3}\))+/, ''))
		.filter(segment => segment !== '' && !segment.startsWith('(') && !segment.startsWith('@'))

	return `/${segments.join('/')}`
}

const listPages = (dir: string): string[] =>
	readdirSync(dir).flatMap(name => {
		const path = join(dir, name)

		if (statSync(path).isDirectory()) return listPages(path)

		return name === 'page.tsx' ? [path] : []
	})

/** Every page under `src/app` whose URL is in a protected area, with its source. Found by URL, so a new route group needs no list. */
export const protectedPages = (): ProtectedPage[] =>
	listPages(APP)
		.map(path => ({
			file: relative(APP, path).split(sep).join('/'),
			source: readFileSync(path, 'utf8'),
		}))
		.map(page => ({ ...page, url: urlOfPage(page.file) }))
		.filter(page => isProtectedPath(page.url))
