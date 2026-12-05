import { Suspense } from 'react'
import { ShellRoute } from 'components/design/ShellRoute'
import { Spinner } from 'components/ui/Spinner'
import { SHELL_NAMES } from 'constants/navigation'

export const generateStaticParams = () => SHELL_NAMES.map(shell => ({ shell }))

// Full bleed: no gallery header and no second theme switch, so the shell's own page header is the one h1.
// `params` is URL data, so it is read inside Suspense, as Next.js asks.
const ShellPage = ({ params }: PageProps<'/design/shells/[shell]'>) => (
	<Suspense
		fallback={
			<main className='p-6'>
				<Spinner label='Loading the shell' />
			</main>
		}>
		<ShellRoute params={params} />
	</Suspense>
)

export default ShellPage
