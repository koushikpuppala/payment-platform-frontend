import { RedirectSignedIn } from 'components/auth/RedirectSignedIn'
import { RegisterForm } from 'components/auth/RegisterForm'
import { Suspense } from 'react'

const RegisterPage = () => (
	<>
		{/* A visitor who is already signed in is sent on to their own first page. */}
		<Suspense fallback={null}>
			<RedirectSignedIn />
		</Suspense>
		<RegisterForm />
	</>
)

export default RegisterPage
