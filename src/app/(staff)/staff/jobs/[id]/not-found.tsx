// biome-ignore lint/style/useFilenamingConvention: Next.js looks for a file with exactly this name
import { EmptyState } from 'components/ui/EmptyState'
import { PageHeader } from 'components/ui/PageHeader'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'

const StaffJobNotFound = () => (
	<>
		<PageHeader title='Job not found' />
		<EmptyState
			title='We could not find that job'
			description='It may not exist, or it may not be in your branches.'
			action={
				<Link href={ROUTES.staffJobs} className='underline underline-offset-2'>
					Back to jobs
				</Link>
			}
		/>
	</>
)

export default StaffJobNotFound
