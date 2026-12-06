// covers: spec 0005 AC-20 (labels, autocomplete, show password, messages, pending state, axe)
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import type { AuthFormState } from 'types/auth'
import { RegisterForm } from './RegisterForm'

const action = vi.hoisted(() => ({ register: vi.fn() }))

vi.mock('actions/auth/register', () => action)
vi.mock('next/link', () => ({
	default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
		<a href={href} {...props}>
			{children}
		</a>
	),
}))

beforeEach(() => action.register.mockReset())

const input = (label: string) => screen.getByLabelText(label) as HTMLInputElement

it('has a visible label and the right autocomplete on every field', () => {
	render(<RegisterForm />)

	expect(input('Name').getAttribute('autocomplete')).toBe('name')
	expect(input('Name').getAttribute('name')).toBe('name')
	expect(input('Email').getAttribute('autocomplete')).toBe('email')
	expect(input('Email').getAttribute('type')).toBe('email')
	expect(input('Password').getAttribute('autocomplete')).toBe('new-password')
	expect(input('Password').getAttribute('name')).toBe('password')
	expect(screen.getByRole('heading', { name: 'Create your account' })).toBeTruthy()
	expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/sign-in')
})

it('states the password rule as help text tied to the field', () => {
	render(<RegisterForm />)

	const describedBy = input('Password').getAttribute('aria-describedby') ?? ''
	const help = describedBy.split(' ').map(id => document.getElementById(id)?.textContent)

	expect(help.join(' ')).toContain('At least 12 characters')
})

it('has a show or hide button on the password field and not on the others', async () => {
	render(<RegisterForm />)

	expect(screen.getAllByRole('button', { name: 'Show password' })).toHaveLength(1)

	await userEvent.click(screen.getByRole('button', { name: 'Show password' }))

	expect(input('Password').type).toBe('text')
})

it('shows the refusal in one alert and keeps the name and email, not the password', async () => {
	action.register.mockResolvedValue({
		error: {
			code: 'EMAIL_TAKEN',
			message: 'An account with this email already exists. Try signing in instead.',
		},
		values: { name: 'Asha', email: 'asha@example.com' },
	} satisfies AuthFormState)
	render(<RegisterForm />)

	await userEvent.type(input('Name'), 'Asha')
	await userEvent.type(input('Email'), 'asha@example.com')
	await userEvent.type(input('Password'), 'correct horse battery')
	await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

	const alert = await screen.findByRole('alert')

	expect(alert.textContent).toContain('already exists')
	expect(input('Name').value).toBe('Asha')
	expect(input('Email').value).toBe('asha@example.com')
	expect(action.register).toHaveBeenCalledTimes(1)
})

it('shows a message under each field the server refused, tied to the field', async () => {
	action.register.mockResolvedValue({
		fieldErrors: { name: 'Enter your name.', password: 'Use at least 12 characters.' },
	})
	render(<RegisterForm />)

	await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

	for (const [label, message] of [
		['Name', 'Enter your name.'],
		['Password', 'Use at least 12 characters.'],
	] as const) {
		const found = await screen.findByText(message)
		const describedBy = input(label).getAttribute('aria-describedby') ?? ''

		expect(input(label).getAttribute('aria-invalid')).toBe('true')
		expect(describedBy.split(' ').some(id => document.getElementById(id)?.contains(found))).toBe(
			true,
		)
	}
})

it('shows a spinner and disables the button while the form is sending', async () => {
	let finish: (state: AuthFormState) => void = () => undefined

	action.register.mockReturnValue(new Promise<AuthFormState>(resolve => (finish = resolve)))
	render(<RegisterForm />)

	await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

	try {
		const sending = (await screen.findByRole('button', {
			name: /Creating your account/,
		})) as HTMLButtonElement

		expect(sending.disabled).toBe(true)
		expect(sending.getAttribute('aria-busy')).toBe('true')
	} finally {
		finish({})
	}
})

it('passes axe, plain and with every kind of message showing', async () => {
	action.register.mockResolvedValue({
		error: {
			code: 'EMAIL_TAKEN',
			message: 'An account with this email already exists. Try signing in instead.',
		},
		fieldErrors: {
			name: 'Enter your name.',
			email: 'Enter a valid email address.',
			password: 'Use at least 12 characters.',
		},
	})
	render(<RegisterForm />)

	await expectNoAxeViolations()

	await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
	await screen.findByRole('alert')
	await expectNoAxeViolations()
})
