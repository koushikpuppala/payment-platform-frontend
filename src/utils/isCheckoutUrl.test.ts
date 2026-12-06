// covers: spec 0006 child 0002 AC-8 (the redirect allow list), spec 0007 child 0004 AC-9
import { expect, it, vi } from 'vitest'
import { isCheckoutUrl } from './isCheckoutUrl'

it('accepts an address on Stripe checkout and on a Razorpay short link', () => {
	expect(isCheckoutUrl('https://checkout.stripe.com/c/pay/cs_test_1')).toBe(true)
	expect(isCheckoutUrl('https://rzp.io/i/abc123')).toBe(true)
	expect(isCheckoutUrl('https://payments.cashfree.com/links/abc')).toBe(true)
	expect(isCheckoutUrl('https://payments-test.cashfree.com/links/abc')).toBe(true)
})

it.each([
	'http://checkout.stripe.com/c/pay/x',
	'http://rzp.io/i/abc',
	'https://rzp.io.evil.example/i/abc',
	'https://payments.cashfree.com.evil.example/x',
	'https://checkout.stripe.com.evil.example/c/pay/x',
	'https://evil.example/https://checkout.stripe.com/',
	'//checkout.stripe.com/c/pay/x',
	'javascript:alert(1)',
	'/payments/1',
	'',
])('refuses %s', value => {
	expect(isCheckoutUrl(value)).toBe(false)
})

it('refuses the Cashfree sandbox page in a production build', async () => {
	vi.stubEnv('NODE_ENV', 'production')
	vi.resetModules()

	const { isCheckoutUrl: inProduction } = await import('./isCheckoutUrl')

	expect(inProduction('https://payments-test.cashfree.com/links/abc')).toBe(false)
	expect(inProduction('https://payments.cashfree.com/links/abc')).toBe(true)
	vi.unstubAllEnvs()
})
