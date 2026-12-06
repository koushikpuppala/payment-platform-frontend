import { RedirectSignedIn } from 'components/auth/RedirectSignedIn'
import { SignInForm } from 'components/auth/SignInForm'
import { Suspense } from 'react'
import { safeNextPath } from 'utils/safeNextPath'

// The first value of a query parameter that may be repeated.
const first = (value: string | string[] | undefined): string | undefined =>
	Array.isArray(value) ? value[0] : value

// `searchParams` is request data, so it is read inside Suspense, as Cache Components asks.
const SignInContent = async ({ searchParams }: Pick<PageProps<'/sign-in'>, 'searchParams'>) => {
	const query = await searchParams

	return (
		<SignInForm
			next={safeNextPath(first(query.next)) ?? ''}
			suspended={first(query.reason) === 'suspended'}
		/>
	)
}

const SignInPage = ({ searchParams }: PageProps<'/sign-in'>) => (
	<>
		{/* A visitor who is already signed in is sent on to their own first page. */}
		<Suspense fallback={null}>
			<RedirectSignedIn />
		</Suspense>
		{/*
		  The form needs `searchParams` (request data), so it streams in behind this boundary. Streamed content stays
		  hidden until a script swaps it in, so with JavaScript off the visitor only ever sees the fallback. The
		  fallback is therefore the whole form, not a spinner: usable on its own. The streamed copy then replaces it
		  with the `next` link and the suspended notice. Without JavaScript, `signIn` recovers `next` from the Referer.
		*/}
		<Suspense fallback={<SignInForm next='' suspended={false} />}>
			<SignInContent searchParams={searchParams} />
		</Suspense>
	</>
)

export default SignInPage
