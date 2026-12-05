// covers: AC-5
import { Field, Label } from '@headlessui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { FOCUS_RING } from 'constants/styles'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Input } from './Input'
import { Textarea } from './Textarea'

it('is a text input labelled by its Field, and takes typing', async () => {
	const onChange = vi.fn()

	render(
		<Field>
			<Label>Customer</Label>
			<Input onChange={onChange} />
		</Field>,
	)

	await userEvent.type(screen.getByLabelText('Customer'), 'ab')

	expect(screen.getByLabelText('Customer').getAttribute('type')).toBe('text')
	expect(onChange).toHaveBeenCalledTimes(2)
	await expectNoAxeViolations()
})

it('takes its height from the density and carries the focus ring and the error border', () => {
	render(
		<Field>
			<Label>Customer</Label>
			<Input invalid />
		</Field>,
	)

	const input = screen.getByLabelText('Customer')
	const classes = input.className.split(' ')

	expect(classes).toContain('h-(--control-h)')
	expect(classes).toContain('border-input')
	expect(classes).toContain('data-invalid:border-danger')
	expect(input.getAttribute('aria-invalid')).toBe('true')

	for (const name of FOCUS_RING.split(' ')) expect(classes).toContain(name)
})

it('takes a type, for the date inputs of the table filters', () => {
	render(
		<Field>
			<Label>From</Label>
			<Input type='date' />
		</Field>,
	)

	expect(screen.getByLabelText('From').getAttribute('type')).toBe('date')
})

it('draws a textarea with three rows unless told otherwise', async () => {
	render(
		<Field>
			<Label>Note</Label>
			<Textarea />
		</Field>,
	)

	const note = screen.getByLabelText('Note')

	expect(note.tagName).toBe('TEXTAREA')
	expect(note.getAttribute('rows')).toBe('3')
	await expectNoAxeViolations()
})
