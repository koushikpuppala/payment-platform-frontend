export const ROUTES = {
	home: '/',
	invoices: '/invoices',
	payments: '/payments',
	staffPayments: '/staff/payments',
	staffJobs: '/staff/jobs',
	admin: '/admin',
	adminPayments: '/admin/payments',
	adminGateways: '/admin/gateways',
	signIn: '/sign-in',
	register: '/register',
	forgotPassword: '/forgot-password',
	resetPassword: '/reset-password',
	verifyEmail: '/verify-email',
	account: '/account',
	// Development only. Returns 404 in a production build.
	design: '/design',
} as const

/** The page of one invoice. The id is checked by the loader before it reaches the backend. */
export const invoicePath = (id: string): string => `${ROUTES.invoices}/${encodeURIComponent(id)}`

/** The admin review page of one payment. */
export const adminPaymentPath = (id: string): string =>
	`${ROUTES.adminPayments}/${encodeURIComponent(id)}`

/** The staff review page of one payment. */
export const staffPaymentPath = (id: string): string =>
	`${ROUTES.staffPayments}/${encodeURIComponent(id)}`

/** The staff page of one installation job. */
export const staffJobPath = (id: string): string => `${ROUTES.staffJobs}/${encodeURIComponent(id)}`

/** The status page of one payment. The id is checked before it is used in an address. */
export const paymentPath = (id: string): string => `${ROUTES.payments}/${encodeURIComponent(id)}`

/**
 * The areas that need a signed in user, matched on path segment boundaries (`/invoices` and `/invoices/1`, not
 * `/invoicesx`). The same list says which `next` values a sign in may honour.
 */
export const PROTECTED_PREFIXES = [
	ROUTES.invoices,
	ROUTES.payments,
	ROUTES.account,
	'/staff',
	ROUTES.admin,
] as const

/** Where each role lands after signing in. Role checks wait for row 10: this only picks the first page. */
export const LANDING_PATHS = {
	customer: ROUTES.invoices,
	staff: ROUTES.staffPayments,
	admin: ROUTES.admin,
} as const
