// biome-ignore lint/style/useFilenamingConvention: Next.js looks for a file with exactly this name
import { EmptyState } from 'components/ui/EmptyState'
import { PageHeader } from 'components/ui/PageHeader'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'

const StaffPaymentNotFound = () => (
	<>
		<PageHeader title='Payment not found' />
		<EmptyState
			title='We could not find that payment'
			description='It may not exist, or it may not be in your branches.'
			action={
				<Link href={ROUTES.staffPayments} className='underline underline-offset-2'>
					Back to payments
				</Link>
			}
		/>
	</>
)

export default StaffPaymentNotFound
