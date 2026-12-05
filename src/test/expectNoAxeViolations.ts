import axe from 'axe-core'
import { expect } from 'vitest'

/**
 * Runs axe on the whole `document.body` (Headless UI portals render outside the test container)
 * and fails with the rule names. jsdom cannot see colour, so colour contrast is proved by the
 * token contrast test and by the browser axe run on the gallery. Page level rules are off,
 * because a component is rendered on its own, not as a page.
 */
export const expectNoAxeViolations = async () => {
	const results = await axe.run(document.body, {
		rules: {
			'color-contrast': { enabled: false },
			region: { enabled: false },
			'landmark-one-main': { enabled: false },
			'page-has-heading-one': { enabled: false },
		},
	})

	expect(results.violations.map(violation => `${violation.id}: ${violation.help}`)).toEqual([])
}
