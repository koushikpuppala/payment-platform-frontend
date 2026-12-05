// covers: AC-8
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { APP_NAME } from './brand'

it('is the product name, and the page title takes it from here', () => {
	expect(APP_NAME).toBe('Payment Platform')

	const layout = readFileSync(join(process.cwd(), 'src/app/layout.tsx'), 'utf8')

	expect(layout).toMatch(/title: APP_NAME/)
})
