// covers: spec 0005 AC-21 (the menu loads behind Suspense, so the bar does not jump or flash a wrong name)
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { UserMenuFallback } from './UserMenuFallback'

it('is hidden from assistive technology, since it says nothing yet', () => {
	const { container } = render(<UserMenuFallback />)

	expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
})

it('holds no text, no button and no link, so nothing can be read or pressed before the real menu arrives', () => {
	const { container } = render(<UserMenuFallback />)

	expect(container.textContent).toBe('')
	expect(container.querySelector('button, a, input')).toBeNull()
})

it('has no accessibility violations', async () => {
	render(<UserMenuFallback />)
	await expectNoAxeViolations()
})
