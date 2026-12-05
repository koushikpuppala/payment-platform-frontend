// covers: AC-5, AC-7
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import type { Tone } from 'types/status'
import { Badge } from './Badge'

const TONES: Tone[] = ['neutral', 'info', 'success', 'warning', 'danger']

it.each(TONES)('shows the label and an icon for the %s tone, never colour alone', tone => {
	const { container } = render(<Badge tone={tone}>Some status</Badge>)

	expect(screen.getByText('Some status')).toBeTruthy()

	const icon = container.querySelector('svg')

	expect(icon).not.toBeNull()
	expect(icon?.getAttribute('aria-hidden')).toBe('true')
})

it('is neutral when it has no tone', () => {
	render(<Badge>Void</Badge>)

	const classes = screen.getByText('Void').className.split(' ')

	expect(classes).toContain('bg-muted')
	expect(classes).toContain('text-muted-foreground')
})

it('pairs each tone ink with its own soft tint', () => {
	for (const tone of ['info', 'success', 'warning', 'danger'] as const) {
		const { unmount } = render(<Badge tone={tone}>{tone}</Badge>)
		const classes = screen.getByText(tone).className.split(' ')

		expect(classes).toContain(`bg-${tone}-soft`)
		expect(classes).toContain(`text-${tone}`)
		unmount()
	}
})

it('keeps one icon per tone', () => {
	const shapes = TONES.map(tone => {
		const { container, unmount } = render(<Badge tone={tone}>{tone}</Badge>)
		const shape = container.querySelector('svg')?.getAttribute('class') ?? ''

		unmount()

		return shape
	})

	expect(new Set(shapes).size).toBe(TONES.length)
})

it('has no accessibility violations', async () => {
	render(
		<ul>
			{TONES.map(tone => (
				<li key={tone}>
					<Badge tone={tone}>{tone}</Badge>
				</li>
			))}
		</ul>,
	)

	await expectNoAxeViolations()
})
