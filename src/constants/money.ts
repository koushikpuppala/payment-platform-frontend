import type { Currency } from 'types/money'

/** INR groups digits the Indian way (1,23,456), USD the US way (123,456). Two decimals for both. */
export const CURRENCY_LOCALES: Record<Currency, string> = {
	INR: 'en-IN',
	USD: 'en-US',
}

export const MINOR_UNITS_PER_MAJOR = 100
