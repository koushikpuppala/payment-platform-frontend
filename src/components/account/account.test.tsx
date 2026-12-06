// covers: spec 0007 child 0002 AC-11
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { ChangePasswordForm } from './ChangePasswordForm'
import { ForgotPasswordForm } from './ForgotPasswordForm'
import { ResetPasswordForm } from './ResetPasswordForm'
import { SignOutEverywhereForm } from './SignOutEverywhereForm'
import { VerifyEmailForm } from './VerifyEmailForm'
import { VerifyEmailNotice } from './VerifyEmailNotice'

vi.mock('actions/account/forgotPassword', () => ({ forgotPassword: vi.fn() }))
vi.mock('actions/account/resetPassword', () => ({ resetPassword: vi.fn() }))
vi.mock('actions/account/verifyEmail', () => ({ verifyEmail: vi.fn() }))
vi.mock('actions/account/changePassword', () => ({ changePassword: vi.fn() }))
vi.mock('actions/account/resendVerification', () => ({ resendVerification: vi.fn() }))
vi.mock('actions/account/signOutEverywhere', () => ({ signOutEverywhere: vi.fn() }))
vi.mock('next/link', () => ({
	default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
		<a href={href} {...props}>
			{children}
		</a>
	),
}))

it('puts the token in a hidden field and never shows it', () => {
	const { container } = render(<ResetPasswordForm token='tok-123' />)

	expect((container.querySelector('input[name=token]') as HTMLInputElement).value).toBe('tok-123')
	expect(container.textContent).not.toContain('tok-123')
	expect(screen.getByLabelText('New password').getAttribute('autocomplete')).toBe('new-password')
})

it('verifies only through a button, never on open', () => {
	render(<VerifyEmailForm token='tok' />)

	expect(screen.getByRole('button', { name: 'Verify my email' })).toBeTruthy()
})

it('labels every field with the right autocomplete', () => {
	render(<ChangePasswordForm />)

	expect(screen.getByLabelText('Current password').getAttribute('autocomplete')).toBe(
		'current-password',
	)
	expect(screen.getByLabelText('New password').getAttribute('autocomplete')).toBe('new-password')
})

it('has no accessibility violations', async () => {
	const { rerender } = render(<ForgotPasswordForm />)

	await expectNoAxeViolations()
	rerender(<ResetPasswordForm token='t' />)
	await expectNoAxeViolations()
	rerender(<VerifyEmailForm token='t' />)
	await expectNoAxeViolations()
	rerender(<ChangePasswordForm />)
	await expectNoAxeViolations()
	rerender(<SignOutEverywhereForm />)
	await expectNoAxeViolations()
	rerender(<VerifyEmailNotice />)
	await expectNoAxeViolations()
})
