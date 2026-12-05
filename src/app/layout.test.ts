// covers: AC-15
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

// The layout imports next/font/local through fonts.ts, which only works in a Next build, so the
// rules of the root layout are checked on its source text.
const layout = readFileSync(join(process.cwd(), 'src/app/layout.tsx'), 'utf8')

it('reads no request data, so pages stay prerendered under Cache Components', () => {
	expect(layout).not.toMatch(/next\/headers/)
	expect(layout).not.toMatch(/\bcookies\b/)
	expect(layout).not.toMatch(/\bconnection\b/)
})

it('puts the theme script in the head and lets it change <html> before React hydrates', () => {
	expect(layout).toMatch(
		/<head>[\s\S]*dangerouslySetInnerHTML=\{\{ __html: themeInitScript \}\}[\s\S]*<\/head>/,
	)
	expect(layout).toMatch(/<html[\s\S]*suppressHydrationWarning/)
})

it('has exactly one dangerouslySetInnerHTML, with a reason beside it', () => {
	expect(layout.match(/dangerouslySetInnerHTML/g)).toHaveLength(1)
	expect(layout).toMatch(/biome-ignore lint\/security\/noDangerouslySetInnerHtml: \S/)
})

it('sets the font on the html element and mounts ThemeSync', () => {
	expect(layout).toMatch(/inter\.variable/)
	expect(layout).toMatch(/<ThemeSync \/>/)
})
