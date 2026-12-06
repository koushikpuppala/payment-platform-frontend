import { requireUser } from 'actions/auth/requireUser'
import { ChangePasswordForm } from 'components/account/ChangePasswordForm'
import { SignOutEverywhereForm } from 'components/account/SignOutEverywhereForm'
import { VerifyEmailNotice } from 'components/account/VerifyEmailNotice'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { Card, CardContent } from 'components/ui/Card'
import { PageHeader } from 'components/ui/PageHeader'

const AccountPage = async () => {
	// The check lives in the page, as its first step (spec 0005 AC-19). A signed out visitor is sent to sign in.
	const user = await requireUser({ roles: ['customer'] })

	if (!user) return <SessionUnavailable />

	return (
		<>
			<PageHeader title='Account' description={user.email} />
			<div className='flex max-w-xl flex-col gap-6'>
				{user.emailVerified === false ? <VerifyEmailNotice /> : null}
				<Card>
					<CardContent>
						<ChangePasswordForm />
					</CardContent>
				</Card>
				<Card>
					<CardContent>
						<SignOutEverywhereForm />
					</CardContent>
				</Card>
			</div>
		</>
	)
}

export default AccountPage
