import { CustomerShell } from 'components/shells/CustomerShell'
import { NAV_ITEMS, PLACEHOLDER_USER } from 'constants/navigation'
import type { RootLayoutProps } from 'types/components'

const CustomerLayout = ({ children }: RootLayoutProps) => (
	<CustomerShell navItems={NAV_ITEMS.customer} user={PLACEHOLDER_USER}>
		{children}
	</CustomerShell>
)

export default CustomerLayout
