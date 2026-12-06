import { getCurrentUser } from 'actions/auth/getCurrentUser'
import { redirect } from 'next/navigation'
import { landingPathFor } from 'utils/landingPath'

/**
 * Put it inside a `Suspense` on a page for visitors who are not signed in (`/`, `/sign-in`, `/register`). A signed
 * in user is sent to the first page of their role: customer to the invoices, staff to the payments, admin to the
 * admin area (spec 0005 AC-19). The role is not in the token, so the proxy cannot do this, the backend tells us.
 * It draws nothing, and never delays the page around it. A visitor who is signed out, or whose session cannot be
 * read right now, simply sees the page.
 */
export const RedirectSignedIn = async () => {
	const result = await getCurrentUser()

	// Only a user is sent on. Signed out and unavailable both leave the page as it is, so its forms stay usable.
	if (result.status === 'user') redirect(landingPathFor(result.user.role))

	return null
}
