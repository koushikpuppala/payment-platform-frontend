import { Suspense } from 'react'
import { RedirectSignedIn } from 'components/auth/RedirectSignedIn'
import { BackendStatus } from 'components/status/BackendStatus'

const Home = () => (
	<main className='mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-16'>
		{/* A signed in visitor is sent to the first page of their role. Nobody else waits for this. */}
		<Suspense fallback={null}>
			<RedirectSignedIn />
		</Suspense>
		<header className='flex flex-col gap-2'>
			<h1 className='text-4xl font-semibold tracking-tight'>Payment Platform</h1>
			<p className='text-lg text-muted-foreground'>
				Pay invoices through Stripe, Razorpay or Cashfree. Staff and admins monitor, reconcile and
				refund.
			</p>
		</header>

		<section aria-labelledby='status' className='flex flex-col gap-3'>
			<h2 id='status' className='text-xl font-semibold'>
				System status
			</h2>
			{/* The status loads while the page streams in, so the rest of the page shows straight away. */}
			<Suspense fallback={<p className='text-sm text-muted-foreground'>Checking the backend…</p>}>
				<BackendStatus />
			</Suspense>
		</section>
	</main>
)

export default Home
