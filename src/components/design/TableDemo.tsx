import { PaymentsDemoTable } from 'components/design/PaymentsDemoTable'
import { DEMO_FILTER_IDS, DEMO_SORTABLE, listDemoPayments } from 'components/design/paymentFixtures'
import { PageHeader } from 'components/ui/PageHeader'
import { ThemeToggle } from 'components/ui/ThemeToggle'
import type { TableDemoProps } from 'types/components'
import { parseListQuery } from 'validations/listQuery'

/**
 * `/design/table`: a server page the way a real list page will be. It turns the address bar into
 * query values with `parseListQuery`, asks a stand in for the backend, and hands plain rows and
 * the total to the client table. Sorting, the status filter, dates and paging all live in the address.
 */
export const TableDemo = async ({ searchParams }: TableDemoProps) => {
	const query = parseListQuery(await searchParams, {
		sortAllowlist: DEMO_SORTABLE,
		filterIds: DEMO_FILTER_IDS,
	})
	const { rows, total } = listDemoPayments(query)

	return (
		<main className='mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-6 md:px-6 lg:px-8'>
			<PageHeader
				title='Data table'
				description='Fixture payments. Sort, filter, pick dates and page: all of it is in the address bar, so you can copy the link.'
				breadcrumbs={[{ label: 'Gallery', href: '/design' }, { label: 'Data table' }]}
				actions={<ThemeToggle />}
			/>
			<PaymentsDemoTable rows={rows} totalCount={total} />
		</main>
	)
}
