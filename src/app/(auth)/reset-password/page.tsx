import { ResetPasswordForm } from 'components/account/ResetPasswordForm'
import { Suspense } from 'react'

// The first value of a query parameter that may be repeated.
const first = (value: string | string[] | undefined): string =>
	(Array.isArray(value) ? value[0] : value) ?? ''

// `searchParams` is request data, so it is read inside Suspense, as Cache Components asks.
const ResetContent = async ({
	searchParams,
}: Pick<PageProps<'/reset-password'>, 'searchParams'>) => {
	const query = await searchParams

	return <ResetPasswordForm token={first(query.token)} />
}

const ResetPasswordPage = ({ searchParams }: PageProps<'/reset-password'>) => (
	// The fallback is the whole form, so the page is usable on its own (see the sign in page). Without JavaScript the
	// hidden token is empty and the action reads it from the Referer (`tokenFromReferer`).
	<Suspense fallback={<ResetPasswordForm token='' />}>
		<ResetContent searchParams={searchParams} />
	</Suspense>
)

export default ResetPasswordPage
