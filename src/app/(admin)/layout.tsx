import { AdminShell } from 'components/shells/AdminShell'
import { NAV_ITEMS, PLACEHOLDER_USER } from 'constants/navigation'
import type { RootLayoutProps } from 'types/components'

const AdminLayout = ({ children }: RootLayoutProps) => (
	<AdminShell navItems={NAV_ITEMS.admin} user={PLACEHOLDER_USER}>
		{children}
	</AdminShell>
)

export default AdminLayout
