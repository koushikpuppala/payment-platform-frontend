// covers: AC-6, AC-8
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { MAIN_ID, SkipLink } from './SkipLink'

it('is a link to the main region, named in words', async () => {
	render(<SkipLink />)

	const link = screen.getByRole('link', { name: 'Skip to content' })

	expect(link.getAttribute('href')).toBe(`#${MAIN_ID}`)
	expect(MAIN_ID).toBe('main')
	await expectNoAxeViolations()
})

it('is hidden until it has keyboard focus, and then shows with the focus ring', () => {
	render(<SkipLink />)

	const classes = screen.getByRole('link', { name: 'Skip to content' }).className.split(' ')

	expect(classes).toContain('sr-only')
	expect(classes).toContain('focus:not-sr-only')
	expect(classes).toContain('focus-visible:ring-2')
})

it('is the first thing a keyboard user reaches', async () => {
	const { default: userEvent } = await import('@testing-library/user-event')

	render(
		<>
			<SkipLink />
			<button type='button'>Other</button>
		</>,
	)
	await userEvent.tab()

	expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Skip to content' }))
})
