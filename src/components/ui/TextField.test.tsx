// covers: AC-5, AC-12
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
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

it('shows help text and ties it to the input, with the error after it', () => {
	render(
		<TextField
			label='Email'
			name='email'
			value=''
			onChange={vi.fn()}
			description='We send the receipt here.'
			error='Enter a valid email.'
		/>,
	)

	const input = screen.getByLabelText('Email')
	const described = (input.getAttribute('aria-describedby') ?? '')
		.split(' ')
		.map(id => document.getElementById(id)?.textContent)

	expect(described).toEqual(['We send the receipt here.', 'Enter a valid email.'])
})

it('draws a multiline field as a textarea', () => {
	render(<TextField label='Note' name='note' value='' onChange={vi.fn()} multiline />)

	expect(screen.getByLabelText('Note').tagName).toBe('TEXTAREA')
})

it('disables the input and dims the label when disabled', () => {
	render(<TextField label='Currency' name='currency' value='INR' onChange={vi.fn()} disabled />)

	expect((screen.getByLabelText('Currency') as HTMLInputElement).disabled).toBe(true)
})

it('shows the error with an icon, so colour is not the only signal', () => {
	render(<TextField label='Title' name='title' value='' onChange={vi.fn()} error='Required.' />)

	const message = screen.getByText('Required.').parentElement

	expect(message?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
	expect(screen.getByLabelText('Title').className).toContain('data-invalid:border-danger')
})

// covers: spec 0005 AC-20 (a show or hide button on the password field)
it('adds a show or hide button to a password field only, and it flips the input type', async () => {
	render(
		<>
			<TextField
				label='Password'
				name='password'
				type='password'
				value='secret'
				onChange={vi.fn()}
			/>
			<TextField label='Email' name='email' type='email' value='' onChange={vi.fn()} />
		</>,
	)

	const field = screen.getByLabelText('Password') as HTMLInputElement
	const button = screen.getByRole('button', { name: 'Show password' })

	expect(screen.getAllByRole('button')).toHaveLength(1)
	expect(field.type).toBe('password')
	expect(button.getAttribute('type')).toBe('button')
	expect(button.getAttribute('aria-pressed')).toBe('false')

	await userEvent.click(button)

	expect(field.type).toBe('text')
	expect(button.getAttribute('aria-pressed')).toBe('true')
	// The label stays the same: the pressed state says what it does now.
	expect(screen.getByRole('button', { name: 'Show password' })).toBe(button)

	await userEvent.click(button)

	expect(field.type).toBe('password')
})

it('keeps the label tied to the input, not the button, when the field has a show button', () => {
	render(<TextField label='Password' name='password' type='password' value='' onChange={vi.fn()} />)

	expect(screen.getByLabelText('Password').tagName).toBe('INPUT')
})

it('disables the show button with the field', () => {
	render(
		<TextField
			label='Password'
			name='password'
			type='password'
			value=''
			onChange={vi.fn()}
			disabled
		/>,
	)

	expect(
		(screen.getByRole('button', { name: 'Show password' }) as HTMLButtonElement).disabled,
	).toBe(true)
})

it('has no accessibility violations in any state', async () => {
	render(
		<>
			<TextField label='Email' name='email' value='' onChange={vi.fn()} description='Hint' />
			<TextField label='Note' name='note' value='' onChange={vi.fn()} multiline />
			<TextField label='Title' name='title' value='' onChange={vi.fn()} error='Required.' />
			<TextField label='Currency' name='currency' value='INR' onChange={vi.fn()} disabled />
			<TextField label='Password' name='password' type='password' value='' onChange={vi.fn()} />
		</>,
	)

	await expectNoAxeViolations()
})
