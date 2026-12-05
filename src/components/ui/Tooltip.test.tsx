// covers: AC-5, AC-6
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Tooltip } from './Tooltip'

const setup = () =>
	render(
		<Tooltip content='Copies the payment reference'>
			<button type='button'>Copy</button>
		</Tooltip>,
	)

it('shows nothing until the control is hovered or focused', () => {
	setup()

	expect(screen.queryByRole('tooltip')).toBeNull()
	expect(screen.getByRole('button', { name: 'Copy' }).getAttribute('aria-describedby')).toBeNull()
})

it('opens on hover, and is tied to the control with aria-describedby', async () => {
	setup()

	const button = screen.getByRole('button', { name: 'Copy' })

	await userEvent.hover(button)

	const tip = screen.getByRole('tooltip')

	expect(tip.textContent).toBe('Copies the payment reference')
	expect(button.getAttribute('aria-describedby')).toBe(tip.id)
	await expectNoAxeViolations()
})

it('closes when the pointer leaves', async () => {
	setup()

	const button = screen.getByRole('button', { name: 'Copy' })

	await userEvent.hover(button)
	await userEvent.unhover(button)

	expect(screen.queryByRole('tooltip')).toBeNull()
})

it('opens on keyboard focus and closes when focus leaves', async () => {
	render(
		<>
			<Tooltip content='Copies the payment reference'>
				<button type='button'>Copy</button>
			</Tooltip>
			<button type='button'>Next</button>
		</>,
	)

	await userEvent.tab()
	expect(screen.getByRole('tooltip')).toBeTruthy()

	await userEvent.tab()
	expect(screen.queryByRole('tooltip')).toBeNull()
})

it('closes on Escape, even while the pointer rests on the control', async () => {
	setup()

	await userEvent.hover(screen.getByRole('button', { name: 'Copy' }))
	expect(screen.getByRole('tooltip')).toBeTruthy()

	await userEvent.keyboard('{Escape}')
	expect(screen.queryByRole('tooltip')).toBeNull()
})

it('is drawn as an overlay: its own surface, a border and the overlay shadow', async () => {
	setup()
	await userEvent.hover(screen.getByRole('button', { name: 'Copy' }))

	const classes = screen.getByRole('tooltip').className.split(' ')

	expect(classes).toContain('bg-overlay')
	expect(classes).toContain('border')
	expect(classes).toContain('shadow-(--shadow-overlay)')
})

it('keeps the aria-describedby the control already had, with and without the tooltip open', async () => {
	render(
		<>
			<p id='hint'>Use the payment reference from the invoice.</p>
			<Tooltip content='Copies the payment reference'>
				<button type='button' aria-describedby='hint'>
					Copy
				</button>
			</Tooltip>
		</>,
	)

	const button = screen.getByRole('button', { name: 'Copy' })

	expect(button.getAttribute('aria-describedby')).toBe('hint')

	await userEvent.hover(button)

	const described = (button.getAttribute('aria-describedby') ?? '').split(' ')

	expect(described).toContain('hint')
	expect(described).toContain(screen.getByRole('tooltip').id)
})

it('keeps its own description on a control that has none, and leaves no empty attribute', () => {
	render(
		<Tooltip content='Copies the payment reference'>
			<button type='button'>Copy</button>
		</Tooltip>,
	)

	expect(screen.getByRole('button', { name: 'Copy' }).hasAttribute('aria-describedby')).toBe(false)
})

it('has no gap between the control and the tooltip, so the pointer can move onto it (WCAG 1.4.13)', async () => {
	setup()
	await userEvent.hover(screen.getByRole('button', { name: 'Copy' }))

	const bubble = screen.getByRole('tooltip')
	const frame = bubble.parentElement

	// The space is padding inside the hover area, never a margin outside it.
	expect(frame?.className).toContain('pb-2')
	expect(bubble.className).not.toMatch(/\bmb-/)

	await userEvent.hover(bubble)
	expect(screen.getByRole('tooltip')).toBeTruthy()
})
