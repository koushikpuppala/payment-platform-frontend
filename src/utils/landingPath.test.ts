// covers: spec 0005 AC-19 (a fixed role to landing page map)
import { expect, it } from 'vitest'
import { landingPathFor } from './landingPath'

it('sends each role to its own first page', () => {
	expect(landingPathFor('customer')).toBe('/invoices')
	expect(landingPathFor('staff')).toBe('/staff/payments')
	expect(landingPathFor('admin')).toBe('/admin')
})

it('sends a role it does not know where a customer lands, never to a page that redirects back', () => {
	expect(landingPathFor('auditor')).toBe('/invoices')
	expect(landingPathFor('')).toBe('/invoices')
})
