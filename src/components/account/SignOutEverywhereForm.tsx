import { signOutEverywhere } from 'actions/account/signOutEverywhere'
import { Button } from 'components/ui/Button'

/** Signs out of every device (spec 0007 child 0002 AC-11). A plain form, so it works without JavaScript. */
export const SignOutEverywhereForm = () => (
	<form action={signOutEverywhere} className='flex flex-col gap-3'>
		<header className='flex flex-col gap-1'>
			<h2 className='text-lg font-semibold tracking-tight'>Sign out of all devices</h2>
			<p className='text-sm text-muted-foreground'>
				Use this if you think someone else has your session. You will have to sign in again here
				too.
			</p>
		</header>
		<Button type='submit' variant='secondary'>
			Sign out of all devices
		</Button>
	</form>
)
