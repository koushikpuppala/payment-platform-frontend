// covers: AC-8
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Avatar } from './Avatar'

it('shows the initials, hidden from assistive tech because the name is always beside it', () => {
	const { container } = render(<Avatar name='Meera Iyer' />)
	const avatar = container.firstElementChild

	expect(avatar?.textContent).toBe('MI')
	expect(avatar?.getAttribute('aria-hidden')).toBe('true')
})

it('is a round well, the one shape besides the switch and spinner that may be', () => {
	const { container } = render(<Avatar name='Meera Iyer' />)

	expect(container.firstElementChild?.className).toContain('rounded-full')
})
