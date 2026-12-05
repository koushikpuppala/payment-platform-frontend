/**
 * A navigation icon by name. The name is a string so a server page can pass it to a client
 * component, which looks the real icon up. A component or a function cannot cross that line.
 */
export type IconName =
	| 'home'
	| 'invoices'
	| 'payments'
	| 'search'
	| 'dashboard'
	| 'gateways'
	| 'refunds'
	| 'audit'
	| 'users'

export type NavItem = {
	label: string
	href: string
	icon: IconName
}

/** The user menu data a shell shows. Pages supply it, shells hold no session logic. */
export type ShellUser = {
	name: string
	roleLabel: string
}

export type Breadcrumb = {
	label: string
	/** Leave it out for the page you are on. */
	href?: string
}

/** The four page frames. */
export type ShellName = 'customer' | 'staff' | 'admin' | 'auth'
