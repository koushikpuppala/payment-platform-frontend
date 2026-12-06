import { PROTECTED_PREFIXES } from 'constants/routes'

/** True for a path inside a protected area, matched on segment boundaries: `/invoices/1` yes, `/invoicesx` no. */
export const isProtectedPath = (path: string): boolean =>
	PROTECTED_PREFIXES.some(prefix => path === prefix || path.startsWith(`${prefix}/`))
