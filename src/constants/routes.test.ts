// covers: AC-8, AC-11
import { expect, it } from 'vitest'
import { ROUTES } from './routes'

it('has unique paths that all start with a slash, and none with a trailing slash except home', () => {
	const paths = Object.values(ROUTES) as string[]

	expect(new Set(paths).size).toBe(paths.length)

	for (const path of paths) {
		expect(path.startsWith('/')).toBe(true)
		if (path !== '/') expect(path.endsWith('/')).toBe(false)
	}
})

it('keeps home at the root and the development gallery at /design', () => {
	expect(ROUTES.home).toBe('/')
	expect(ROUTES.design).toBe('/design')
})
