import Link from 'next/link'
import { ROUTES } from 'constants/routes'

const FOLDERS = [
	['components', 'UI pieces. `ui/` holds generic ones, the rest are grouped by feature.'],
	['actions', 'Server actions and server side data loading. They call the backend.'],
	['lib', 'Small helpers that talk to the outside (the API client, path checks).'],
	['utils', 'Pure helper functions with no side effects.'],
	['contexts', 'React contexts, such as the toast messages.'],
	['reducers', 'State logic for forms, kept apart from the components.'],
	['validations', 'zod schemas that check input.'],
	['constants', 'Fixed values: URLs, routes, limits.'],
	['types', 'Every shared TypeScript type.'],
	['styles', 'The global stylesheet and design tokens.'],
] as const

const Home = () => (
	<main className='mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-16'>
		<header className='flex flex-col gap-2'>
			<h1 className='text-4xl font-semibold tracking-tight'>Next.js Template</h1>
			<p className='text-lg text-foreground/70'>
				A small, working example of how this project is organised. It talks to the NestJS template.
			</p>
			<p>
				<Link href={ROUTES.notes} className='font-medium underline underline-offset-4'>
					Open the Notes example
				</Link>
			</p>
		</header>

		<section aria-labelledby='folders' className='flex flex-col gap-3'>
			<h2 id='folders' className='text-xl font-semibold'>
				What each folder in <code className='font-mono'>src</code> is for
			</h2>
			<dl className='flex flex-col gap-2 text-sm'>
				{FOLDERS.map(([name, description]) => (
					<div key={name} className='flex gap-3'>
						<dt className='w-28 shrink-0 font-mono font-medium'>{name}</dt>
						<dd className='text-foreground/80'>{description}</dd>
					</div>
				))}
			</dl>
		</section>
	</main>
)

export default Home
