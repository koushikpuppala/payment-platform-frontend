import { StaffShell } from 'components/shells/StaffShell'
import { NAV_ITEMS, PLACEHOLDER_USER } from 'constants/navigation'
import type { RootLayoutProps } from 'types/components'

const StaffLayout = ({ children }: RootLayoutProps) => (
	<StaffShell navItems={NAV_ITEMS.staff} user={PLACEHOLDER_USER}>
		{children}
	</StaffShell>
)

export default StaffLayout
