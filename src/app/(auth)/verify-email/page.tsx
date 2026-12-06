import { VerifyEmailForm } from 'components/account/VerifyEmailForm'
import { Suspense } from 'react'

const first = (value: string | string[] | undefined): string =>
	(Array.isArray(value) ? value[0] : value) ?? ''

const VerifyContent = async ({
	searchParams,
}: Pick<PageProps<'/verify-email'>, 'searchParams'>) => {
	const query = await searchParams

	return <VerifyEmailForm token={first(query.token)} />
}

const VerifyEmailPage = ({ searchParams }: PageProps<'/verify-email'>) => (
	<Suspense fallback={<VerifyEmailForm token='' />}>
		<VerifyContent searchParams={searchParams} />
	</Suspense>
)

export default VerifyEmailPage
