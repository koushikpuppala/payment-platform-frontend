// biome-ignore lint/style/useFilenamingConvention: Next.js looks for a file with exactly this name
import { EmptyState } from 'components/ui/EmptyState'
import { PageHeader } from 'components/ui/PageHeader'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'

const InvoiceNotFound = () => (
	<>
		<PageHeader title='Invoice not found' />
		<EmptyState
			title='We could not find that invoice'
			description='It may not exist, or it may not be yours.'
			action={
				<Link href={ROUTES.invoices} className='underline underline-offset-2'>
					Back to your invoices
				</Link>
			}
		/>
	</>
)

export default InvoiceNotFound
