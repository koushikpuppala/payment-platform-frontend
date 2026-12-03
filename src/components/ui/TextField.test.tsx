import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { TextField } from './TextField'

it('connects each label to its own input, even with two fields of the same name', async () => {
	const first = vi.fn()
	const second = vi.fn()

	render(
		<>
			<div data-testid='one'>
				<TextField label='Title' name='title' value='' onChange={first} />
			</div>
			<div data-testid='two'>
				<TextField label='Title' name='title' value='' onChange={second} />
			</div>
		</>,
	)

	const [labelOne, labelTwo] = screen.getAllByText('Title')

	await userEvent.click(labelTwo as HTMLElement)
	await userEvent.keyboard('x')

	expect(second).toHaveBeenCalledWith('x')
	expect(first).not.toHaveBeenCalled()
	expect(labelOne).not.toBe(labelTwo)
})

it('links the error message to the input', () => {
	render(
		<TextField label='Title' name='title' value='' onChange={vi.fn()} error='Title is required.' />,
	)

	const input = screen.getByLabelText('Title')

	expect(input.getAttribute('aria-invalid')).toBe('true')
	expect(
		document.getElementById(input.getAttribute('aria-describedby') as string)?.textContent,
	).toBe('Title is required.')
})
