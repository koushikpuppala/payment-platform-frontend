// covers: AC-5, AC-6
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { FOCUS_RING } from 'constants/styles'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Switch } from './Switch'

const Controlled = () => {
	const [checked, setChecked] = useState(false)

	return (
		<Switch
			label='Gateway enabled'
			description='Turn it off to stop new payments.'
			checked={checked}
			onChange={setChecked}
		/>
	)
}

it('is a switch named by its label, and toggles with Space', async () => {
	render(<Controlled />)

	const toggle = screen.getByRole('switch', { name: 'Gateway enabled' })

	expect(toggle.getAttribute('aria-checked')).toBe('false')
	await userEvent.tab()
	expect(document.activeElement).toBe(toggle)

	await userEvent.keyboard(' ')
	expect(toggle.getAttribute('aria-checked')).toBe('true')
	await expectNoAxeViolations()
})

it('describes itself with its help text', () => {
	render(<Controlled />)

	const toggle = screen.getByRole('switch')

	expect(
		document.getElementById(toggle.getAttribute('aria-describedby') as string)?.textContent,
	).toBe('Turn it off to stop new payments.')
})

it('moves its thumb and motion only when motion is allowed', () => {
	render(<Controlled />)

	const toggle = screen.getByRole('switch')
	const thumb = toggle.querySelector('span')?.className.split(' ') ?? []

	expect(toggle.className).toContain('motion-safe:transition-colors')
	expect(thumb).toContain('motion-safe:transition-transform')
	expect(thumb).toContain('group-data-checked:translate-x-6')
})

it('carries the focus ring contract', () => {
	render(<Controlled />)

	const classes = screen.getByRole('switch').className.split(' ')

	for (const name of FOCUS_RING.split(' ')) expect(classes).toContain(name)
})

it('does not toggle when disabled', async () => {
	const onChange = vi.fn()

	render(<Switch label='Locked' checked={false} onChange={onChange} disabled />)
	await userEvent.click(screen.getByRole('switch'))

	expect(onChange).not.toHaveBeenCalled()
	await expectNoAxeViolations()
})
