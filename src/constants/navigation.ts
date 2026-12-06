import { ROUTES } from 'constants/routes'
import type { NavItem, ShellName } from 'types/navigation'

// The links of each shell. Showing or hiding one is presentation only: the backend decides who may
// see what (rows 6 and 10). A link may 404 until the row that adds its page lands.
export const NAV_ITEMS: Record<Exclude<ShellName, 'auth'>, NavItem[]> = {
	customer: [
		{ label: 'Invoices', href: ROUTES.invoices, icon: 'invoices' },
		{ label: 'Payments', href: ROUTES.payments, icon: 'payments' },
		{ label: 'Account', href: ROUTES.account, icon: 'users' },
	],
	staff: [{ label: 'Payments', href: ROUTES.staffPayments, icon: 'search' }],
	admin: [
		{ label: 'Overview', href: ROUTES.admin, icon: 'dashboard' },
		{ label: 'Payments', href: ROUTES.adminPayments, icon: 'payments' },
		{ label: 'Gateways', href: ROUTES.adminGateways, icon: 'gateways' },
	],
}

// Each shell lists only its own role's links, and `requireUser({ roles })` sends a user of another role to their
// own landing page (spec 0006 child 0004, AC-7). The signed in user comes from `UserMenu`, which the layouts pass
// to the shells as a slot (spec 0005).

/** The four page frames, in the order the gallery shows them. */
export const SHELL_NAMES: readonly ShellName[] = ['customer', 'staff', 'admin', 'auth']
