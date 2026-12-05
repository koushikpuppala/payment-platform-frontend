import { Wallet } from 'lucide-react'
import Link from 'next/link'
import { APP_NAME } from 'constants/brand'
import { FOCUS_RING } from 'constants/styles'
import { ROUTES } from 'constants/routes'
import { classNames } from 'utils/classNames'

/** The product name as text with a small icon in the accent. No logo file, no illustration. */
export const Wordmark = () => (
	<Link
		href={ROUTES.home}
		className={classNames(
			'inline-flex items-center gap-2 rounded-md text-base font-semibold text-foreground',
			FOCUS_RING,
		)}>
		<Wallet aria-hidden='true' className='size-5 text-primary-ink' />
		{APP_NAME}
	</Link>
)
