// covers: AC-5, AC-6
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { FOCUS_RING } from 'constants/styles'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Checkbox } from './Checkbox'

const Controlled = () => {
	const [checked, setChecked] = useState(false)

	return <Checkbox label='Email me a receipt' checked={checked} onChange={setChecked} />
}

it('is a checkbox named by its label, and toggles with Space', async () => {
	render(<Controlled />)

	const box = screen.getByRole('checkbox', { name: 'Email me a receipt' })

	expect(box.getAttribute('aria-checked')).toBe('false')
	await userEvent.tab()
	expect(document.activeElement).toBe(box)

	await userEvent.keyboard(' ')
	expect(box.getAttribute('aria-checked')).toBe('true')

	await userEvent.keyboard(' ')
	expect(box.getAttribute('aria-checked')).toBe('false')
	await expectNoAxeViolations()
})

it('toggles when its label is clicked', async () => {
	const onChange = vi.fn()

	render(<Checkbox label='Remember me' checked={false} onChange={onChange} />)
	await userEvent.click(screen.getByText('Remember me'))

	expect(onChange).toHaveBeenCalledWith(true)
})

it('carries the focus ring contract and shows no ring of its own', () => {
	render(<Controlled />)

	const classes = screen.getByRole('checkbox').className.split(' ')

	for (const name of FOCUS_RING.split(' ')) expect(classes).toContain(name)
	expect(classes).not.toContain('ring-2')
})

it('ties help text and the error to the checkbox', () => {
	render(
		<Checkbox
			label='Accept the terms'
			description='You must accept to pay.'
			error='Accept the terms to continue.'
			checked={false}
			onChange={vi.fn()}
		/>,
	)

	const box = screen.getByRole('checkbox')
	const described = (box.getAttribute('aria-describedby') ?? '')
		.split(' ')
		.map(id => document.getElementById(id)?.textContent)

	expect(described).toEqual(['You must accept to pay.', 'Accept the terms to continue.'])
	expect(box.getAttribute('aria-invalid')).toBe('true')
})

it('does not toggle when disabled', async () => {
	const onChange = vi.fn()

	render(<Checkbox label='Locked' checked={false} onChange={onChange} disabled />)
	await userEvent.click(screen.getByText('Locked'))

	expect(onChange).not.toHaveBeenCalled()
	await expectNoAxeViolations()
})
