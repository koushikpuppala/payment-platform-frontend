import { ROUTES } from 'constants/routes'
import type { NavItem, ShellName, ShellUser } from 'types/navigation'

// The links of each shell. Showing or hiding one is presentation only: the backend decides who may
// see what (rows 6 and 10). A link may 404 until the row that adds its page lands.
export const NAV_ITEMS: Record<Exclude<ShellName, 'auth'>, NavItem[]> = {
	customer: [
		{ label: 'Invoices', href: ROUTES.invoices, icon: 'invoices' },
		{ label: 'Payments', href: ROUTES.payments, icon: 'payments' },
	],
	staff: [{ label: 'Payments', href: ROUTES.staffPayments, icon: 'search' }],
	admin: [
		{ label: 'Overview', href: ROUTES.admin, icon: 'dashboard' },
		{ label: 'Payments', href: ROUTES.adminPayments, icon: 'payments' },
		{ label: 'Gateways', href: ROUTES.adminGateways, icon: 'gateways' },
	],
}

// PLACEHOLDER: replaced by row 6 (sign in), which supplies the real user, and by row 10, which
// supplies role aware links. Shells hold no session logic, so the layouts pass this in for now.
export const PLACEHOLDER_USER: ShellUser = { name: 'Guest', roleLabel: 'Not signed in' }

/** The four page frames, in the order the gallery shows them. */
export const SHELL_NAMES: readonly ShellName[] = ['customer', 'staff', 'admin', 'auth']
