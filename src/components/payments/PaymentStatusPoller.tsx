'use client'

import { POLL_FAST_MS, POLL_FAST_WINDOW_MS, POLL_MAX_MS, POLL_SLOW_MS } from 'constants/payments'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { PaymentPollerProps } from 'types/payment'

/**
 * Asks the server for a fresh status while a payment is pending (spec 0006 child 0003, AC-10). It only calls
 * `router.refresh()`: the page stays server rendered and the Next server stays the only thing that talks to the
 * backend. Every 2 seconds for the first minute, then every 10 seconds, and it stops after 10 minutes. It is drawn
 * only while the payment is pending, so a paid or failed status removes it and the timer with it. After a minute
 * it says the wait can be long, and the link works without JavaScript.
 */
export const PaymentStatusPoller = ({ href }: PaymentPollerProps) => {
	const router = useRouter()
	const [slow, setSlow] = useState(false)

	useEffect(() => {
		const startedAt = Date.now()
		let timer: ReturnType<typeof setTimeout> | undefined

		const schedule = () => {
			const elapsed = Date.now() - startedAt

			if (elapsed >= POLL_MAX_MS) return

			timer = setTimeout(
				() => {
					if (Date.now() - startedAt >= POLL_FAST_WINDOW_MS) setSlow(true)

					// A hidden tab does not need fresh data (two backend calls each time): skip the refresh, keep the clock.
					if (!document.hidden) router.refresh()

					schedule()
				},
				elapsed < POLL_FAST_WINDOW_MS ? POLL_FAST_MS : POLL_SLOW_MS,
			)
		}

		schedule()

		return () => clearTimeout(timer)
	}, [router])

	return (
		<p className='text-sm text-muted-foreground'>
			{slow ? 'Still processing, this can take a few minutes. ' : null}
			<a href={href} className='font-medium text-primary-ink underline underline-offset-2'>
				Refresh status
			</a>
		</p>
	)
}
