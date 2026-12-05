// covers: AC-8, AC-11
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { AuthDemoBody } from './AuthDemoBody'

it('has one h1, an email field, a masked password field and a sign in button', async () => {
	render(<AuthDemoBody />)

	expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
	expect(screen.getByLabelText('Email').getAttribute('type')).toBe('email')
	expect(screen.getByLabelText('Password').getAttribute('type')).toBe('password')
	expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy()
	await expectNoAxeViolations()
})

it('takes typing in both fields, and the password is never shown as text', async () => {
	render(<AuthDemoBody />)

	await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
	await userEvent.type(screen.getByLabelText('Password'), 'secret value')

	expect((screen.getByLabelText('Email') as HTMLInputElement).value).toBe('asha@example.com')
	expect((screen.getByLabelText('Password') as HTMLInputElement).value).toBe('secret value')
	expect(screen.queryByText('secret value')).toBeNull()
})

it('submits nothing: the button is a plain button, not a form submit', () => {
	render(<AuthDemoBody />)

	expect(screen.getByRole('button', { name: 'Sign in' }).getAttribute('type')).toBe('button')
	expect(document.querySelector('form')).toBeNull()
})
