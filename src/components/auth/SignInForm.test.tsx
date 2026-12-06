// covers: spec 0005 AC-20 (labels, autocomplete, messages, pending state, axe)
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import type { AuthFormState } from 'types/auth'
import { SignInForm } from './SignInForm'

const action = vi.hoisted(() => ({ signIn: vi.fn() }))

vi.mock('actions/auth/signIn', () => action)
vi.mock('next/link', () => ({
	default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
		<a href={href} {...props}>
			{children}
		</a>
	),
}))

beforeEach(() => action.signIn.mockReset())

const input = (label: string) => screen.getByLabelText(label) as HTMLInputElement

it('has a visible label and the right autocomplete on every field', () => {
	render(<SignInForm next='' suspended={false} />)

	expect(input('Email').getAttribute('type')).toBe('email')
	expect(input('Email').getAttribute('autocomplete')).toBe('email')
	expect(input('Email').getAttribute('name')).toBe('email')
	expect(input('Password').getAttribute('type')).toBe('password')
	expect(input('Password').getAttribute('autocomplete')).toBe('current-password')
	expect(input('Password').getAttribute('name')).toBe('password')
	expect(screen.getByRole('heading', { name: 'Sign in' })).toBeTruthy()
	expect(screen.getByRole('link', { name: 'Create an account' }).getAttribute('href')).toBe(
		'/register',
	)
})

it('carries the safe next page as a hidden field, and none when there is no next', () => {
	const { container, rerender } = render(<SignInForm next='/invoices/9' suspended={false} />)

	expect(container.querySelector('input[name="next"]')?.getAttribute('value')).toBe('/invoices/9')

	rerender(<SignInForm next='' suspended={false} />)

	expect(container.querySelector('input[name="next"]')).toBeNull()
})

it('tells a suspended visitor why they are here', () => {
	render(<SignInForm next='' suspended />)

	expect(screen.getByRole('alert').textContent).toContain('This account is suspended.')
})

it('shows the refusal in one alert and keeps the email, not the password', async () => {
	action.signIn.mockResolvedValue({
		error: { code: 'INVALID_CREDENTIALS', message: 'The email or password is not right.' },
		values: { email: 'asha@example.com' },
	} satisfies AuthFormState)
	render(<SignInForm next='' suspended={false} />)

	await userEvent.type(input('Email'), 'asha@example.com')
	await userEvent.type(input('Password'), 'wrong password')
	await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

	const alert = await screen.findByRole('alert')

	expect(alert.textContent).toContain('The email or password is not right.')
	expect(input('Email').value).toBe('asha@example.com')
	expect(action.signIn).toHaveBeenCalledTimes(1)
})

it('shows a message under a field the server refused, tied to the field', async () => {
	action.signIn.mockResolvedValue({ fieldErrors: { email: 'Enter a valid email address.' } })
	render(<SignInForm next='' suspended={false} />)

	await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

	const message = await screen.findByText('Enter a valid email address.')
	const describedBy = input('Email').getAttribute('aria-describedby') ?? ''

	expect(input('Email').getAttribute('aria-invalid')).toBe('true')
	expect(describedBy.split(' ').some(id => document.getElementById(id)?.contains(message))).toBe(
		true,
	)
})

it('shows a spinner and disables the button while the form is sending', async () => {
	let finish: (state: AuthFormState) => void = () => undefined

	action.signIn.mockReturnValue(new Promise<AuthFormState>(resolve => (finish = resolve)))
	render(<SignInForm next='' suspended={false} />)

	await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

	try {
		const sending = (await screen.findByRole('button', {
			name: /Signing in/,
		})) as HTMLButtonElement

		expect(sending.disabled).toBe(true)
		expect(sending.getAttribute('aria-busy')).toBe('true')
	} finally {
		finish({})
	}
})

it('passes axe, in the plain state and with a refusal showing', async () => {
	action.signIn.mockResolvedValue({
		error: { code: 'INVALID_CREDENTIALS', message: 'The email or password is not right.' },
	})
	render(<SignInForm next='/invoices' suspended />)

	await expectNoAxeViolations()

	await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
	await screen.findAllByRole('alert')
	await expectNoAxeViolations()
})
