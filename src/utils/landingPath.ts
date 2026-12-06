import { LANDING_PATHS, ROUTES } from 'constants/routes'

/** The first page a role sees after signing in. A role this app does not know lands where a customer does. */
export const landingPathFor = (role: string): string =>
	role === 'staff' || role === 'admin' || role === 'customer'
		? LANDING_PATHS[role]
		: ROUTES.invoices
