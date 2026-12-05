// covers: AC-8
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { IconName } from 'types/navigation'
import { NavIcon } from './NavIcon'

// Every name a server page may pass. `Record<IconName, ...>` makes the compiler list them all.
const NAMES: Record<IconName, true> = {
	home: true,
	invoices: true,
	payments: true,
	search: true,
	dashboard: true,
	gateways: true,
	refunds: true,
	audit: true,
	users: true,
}

it.each(Object.keys(NAMES) as IconName[])(
	'draws an icon for the name %s, hidden from assistive tech',
	name => {
		const { container } = render(<NavIcon name={name} />)
		const icon = container.querySelector('svg')

		expect(icon).not.toBeNull()
		expect(icon?.getAttribute('aria-hidden')).toBe('true')
	},
)

it('draws a different icon for every name', () => {
	const drawings = (Object.keys(NAMES) as IconName[]).map(name => {
		const { container, unmount } = render(<NavIcon name={name} />)
		const html = container.innerHTML

		unmount()

		return html
	})

	expect(new Set(drawings).size).toBe(drawings.length)
})
