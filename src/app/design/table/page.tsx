import { Suspense } from 'react'
import { TableDemo } from 'components/design/TableDemo'
import { Spinner } from 'components/ui/Spinner'

// `searchParams` is request data, and `DataTable` reads the address with `useSearchParams`,
// so both sit inside Suspense (Cache Components).
const DesignTablePage = ({ searchParams }: PageProps<'/design/table'>) => (
	<Suspense
		fallback={
			<main className='p-6'>
				<Spinner label='Loading the table' />
			</main>
		}>
		<TableDemo searchParams={searchParams} />
	</Suspense>
)

export default DesignTablePage
