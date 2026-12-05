import { CURRENCY_LOCALES, MINOR_UNITS_PER_MAJOR } from 'constants/money'
import type { Money } from 'types/money'

/**
 * Shows an amount of minor units as money: `{ amount: 12345600, currency: 'INR' }` gives
 * `₹1,23,456.00`. The digits are split with whole number (BigInt) maths and handed to
 * `Intl.NumberFormat` as an exact decimal string, so no float is ever involved.
 * Throws for an amount that is not a whole number: showing a wrong amount in silence is worse.
 */
export const formatMoney = ({ amount, currency }: Money): string => {
	if (!Number.isSafeInteger(amount)) {
		throw new RangeError(`formatMoney needs a whole number of minor units, got ${amount}`)
	}

	const units = BigInt(MINOR_UNITS_PER_MAJOR)
	const absolute = BigInt(Math.abs(amount))
	const sign = amount < 0 ? '-' : ''
	const whole = absolute / units
	const fraction = String(absolute % units).padStart(2, '0')
	const decimal = `${sign}${whole}.${fraction}` as `${number}`

	return new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
		style: 'currency',
		currency,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(decimal)
}
