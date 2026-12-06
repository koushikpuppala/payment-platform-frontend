// covers: spec 0006 child 0002 AC-8 (the redirect allow list)
import { expect, it } from 'vitest'
import { isCheckoutUrl } from './isCheckoutUrl'

it('accepts an address on Stripe checkout', () => {
	expect(isCheckoutUrl('https://checkout.stripe.com/c/pay/cs_test_1')).toBe(true)
})

it.each([
	'http://checkout.stripe.com/c/pay/x',
	'https://checkout.stripe.com.evil.example/c/pay/x',
	'https://evil.example/https://checkout.stripe.com/',
	'//checkout.stripe.com/c/pay/x',
	'javascript:alert(1)',
	'/payments/1',
	'',
])('refuses %s', value => {
	expect(isCheckoutUrl(value)).toBe(false)
})
