export const ROUTES = {
	home: '/',
	invoices: '/invoices',
	payments: '/payments',
	staffPayments: '/staff/payments',
	admin: '/admin',
	adminPayments: '/admin/payments',
	adminGateways: '/admin/gateways',
	signIn: '/sign-in',
	register: '/register',
	// Development only. Returns 404 in a production build.
	design: '/design',
} as const
