import type { components } from 'types/openapi.generated'

/** An amount in minor units (paise, cents) and its currency, as the backend sends it. */
export type Money = components['schemas']['Money']

export type Currency = Money['currency']
