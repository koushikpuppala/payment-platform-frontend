import { getCurrentUser } from 'actions/auth/getCurrentUser'
import { signOut } from 'actions/auth/signOut'
import { UserBadge } from 'components/shells/UserBadge'
import { Button } from 'components/ui/Button'
import { ROLE_LABELS } from 'constants/auth'

/**
 * The user menu of the three navigation shells (spec 0005 AC-21): the name (or the email when there is no name,
 * as for staff and admin), the role, and a Sign out button in a form that posts to the `signOut` server action.
 * It reads the user, so the layout draws it inside `Suspense` and the rest of the page does not wait for it.
 * It shows nothing for a visitor who is signed out or whose session cannot be read right now: the page's
 * `requireUser()` is what sends the first away and shows `SessionUnavailable` for the second.
 */
export const UserMenu = async () => {
	const result = await getCurrentUser()

	if (result.status !== 'user') return null

	const { user } = result

	return (
		<div className='flex items-center gap-3'>
			<UserBadge
				user={{ name: user.name ?? user.email, roleLabel: ROLE_LABELS[user.role] ?? user.role }}
			/>
			<form action={signOut}>
				<Button type='submit' variant='secondary' size='sm'>
					Sign out
				</Button>
			</form>
		</div>
	)
}
