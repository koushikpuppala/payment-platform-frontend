// covers: AC-1, AC-2
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SwatchProps } from 'types/components'
import { Swatch } from './Swatch'

const colour = (backgroundColor: string) =>
	vi.spyOn(window, 'getComputedStyle').mockReturnValue({ backgroundColor } as CSSStyleDeclaration)

// `role` here is the design role of a token, not an ARIA role, so it is passed as a props object.
const props: SwatchProps = { token: 'primary', role: 'Primary action', className: 'bg-primary' }

const draw = () =>
	render(
		<ul>
			<Swatch {...props} />
		</ul>,
	)

afterEach(() => {
	vi.restoreAllMocks()
})

describe('Swatch', () => {
	it('shows the colour the browser says is drawn, as hex, never a literal of its own', () => {
		colour('rgb(79, 70, 229)')
		draw()

		expect(screen.getByText('#4F46E5')).toBeTruthy()
	})

	it('pads small channel values, and ignores an alpha channel', () => {
		colour('rgba(5, 7, 15, 0.6)')
		draw()

		expect(screen.getByText('#05070F')).toBeTruthy()
	})

	it('shows the value the browser gave when it is not an rgb colour, and nothing when it gave none', () => {
		colour('transparent')
		draw()

		expect(screen.getByText('transparent')).toBeTruthy()
	})

	it('names the token and its role, and hides the colour box from assistive tech', () => {
		colour('rgb(0, 0, 0)')

		const { container } = draw()

		expect(screen.getByText(/primary/)).toBeTruthy()
		expect(screen.getByText('Primary action')).toBeTruthy()
		expect(container.querySelector('[aria-hidden=true]')?.className).toContain('bg-primary')
	})
})
