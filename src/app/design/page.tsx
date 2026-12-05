import { Suspense } from 'react'
import { ComponentSheet } from 'components/design/ComponentSheet'
import { Spinner } from 'components/ui/Spinner'

// `searchParams` is request data, so it is read inside Suspense (Cache Components).
const DesignPage = ({ searchParams }: PageProps<'/design'>) => (
	<Suspense
		fallback={
			<main className='p-6'>
				<Spinner label='Loading the gallery' />
			</main>
		}>
		<ComponentSheet searchParams={searchParams} />
	</Suspense>
)

export default DesignPage
