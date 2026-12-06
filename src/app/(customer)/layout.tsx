import { UserMenu } from 'components/auth/UserMenu'
import { UserMenuFallback } from 'components/auth/UserMenuFallback'
import { CustomerShell } from 'components/shells/CustomerShell'
import { Spinner } from 'components/ui/Spinner'
import { NAV_ITEMS } from 'constants/navigation'
import { Suspense } from 'react'
import type { RootLayoutProps } from 'types/components'

const CustomerLayout = ({ children }: RootLayoutProps) => (
	<CustomerShell
		navItems={NAV_ITEMS.customer}
		userMenu={
			<Suspense fallback={<UserMenuFallback />}>
				<UserMenu />
			</Suspense>
		}>
		{/* Only a boundary, which Cache Components needs above a page that reads the session. The check itself is
		    `requireUser()` in each page: a layout does not run again on a soft navigation (spec 0005 AC-19). */}
		<Suspense fallback={<Spinner label='Checking your session' />}>{children}</Suspense>
	</CustomerShell>
)

export default CustomerLayout
