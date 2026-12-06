import { AuthDemoBody } from 'components/design/AuthDemoBody'
import { SHELL_USERS, shellNav } from 'components/design/fixtures'
import { ShellDemoBody } from 'components/design/ShellDemoBody'
import { UserBadge } from 'components/shells/UserBadge'
import { AdminShell } from 'components/shells/AdminShell'
import { AuthShell } from 'components/shells/AuthShell'
import { CustomerShell } from 'components/shells/CustomerShell'
import { StaffShell } from 'components/shells/StaffShell'
import type { ShellFixtureProps } from 'types/components'

/** One shell, full bleed, with fixture content: the page you review at review point B. */
export const ShellFixture = ({ shell }: ShellFixtureProps) => {
	if (shell === 'auth') {
		return (
			<AuthShell>
				<AuthDemoBody />
			</AuthShell>
		)
	}

	// The gallery has no session, so it draws the user badge directly. The real layouts pass `UserMenu`.
	const props = {
		navItems: shellNav(shell),
		userMenu: <UserBadge user={SHELL_USERS[shell]} />,
	}
	const Shell = { customer: CustomerShell, staff: StaffShell, admin: AdminShell }[shell]

	return (
		<Shell {...props}>
			<ShellDemoBody shell={shell} />
		</Shell>
	)
}
