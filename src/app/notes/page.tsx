import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { NotesLoader } from 'components/notes/NotesLoader'
import { ROUTES } from 'constants/routes'

export const metadata: Metadata = { title: 'Notes' }

const NotesPage = () => (
	<main className='mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16'>
		<header className='flex flex-col gap-2'>
			<Link href={ROUTES.home} className='text-sm underline underline-offset-4'>
				Back
			</Link>
			<h1 className='text-3xl font-semibold tracking-tight'>Notes</h1>
			<p className='text-foreground/70'>
				Page (server) → NotesLoader (server, loads data) → NotesView (client) → server actions →
				NestJS API → PostgreSQL.
			</p>
		</header>

		{/* The data loads while the page streams in, so the rest of the page shows straight away. */}
		<Suspense fallback={<p className='text-sm text-foreground/70'>Loading notes…</p>}>
			<NotesLoader />
		</Suspense>
	</main>
)

export default NotesPage
