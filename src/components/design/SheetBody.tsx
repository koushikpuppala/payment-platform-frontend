import { Section } from 'components/design/Section'
import { Swatch } from 'components/design/Swatch'
import { FieldDemo } from 'components/design/FieldDemo'
import { ControlsDemo } from 'components/design/ControlsDemo'
import {
	MONEY_SAMPLES,
	SAMPLE_ISO,
	STATUS_SAMPLES,
	SWATCHES,
	TYPE_SCALE,
	UNKNOWN_STATUS,
} from 'components/design/fixtures'
import { OverlayDemo } from 'components/design/OverlayDemo'
import { StatesDemo } from 'components/design/StatesDemo'
import { ToastDemo } from 'components/design/ToastDemo'
import { Alert } from 'components/ui/Alert'
import { Amount } from 'components/ui/Amount'
import { Badge } from 'components/ui/Badge'
import { Button } from 'components/ui/Button'
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from 'components/ui/Card'
import { DateTime } from 'components/ui/DateTime'
import { PageHeader } from 'components/ui/PageHeader'
import { Pagination } from 'components/ui/Pagination'
import { Spinner } from 'components/ui/Spinner'
import { StatusBadge } from 'components/ui/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'components/ui/Table'
import { ThemeToggle } from 'components/ui/ThemeToggle'
import type { SheetBodyProps } from 'types/components'

/**
 * Every part built so far, in every state that applies, drawn in whatever mode the surrounding
 * panel has. The sections sit in two columns when the panel is wide (a container query, so it
 * follows the panel and not the screen).
 */
export const SheetBody = ({ titleLevel, modeLabel }: SheetBodyProps) => {
	const Title = titleLevel
	const level = titleLevel === 'h1' ? 'h2' : 'h3'
	// The sample card sits one level below its section, so the heading order never skips.
	const cardLevel = titleLevel === 'h1' ? 'h3' : 'h4'
	// Two panels on one page draw the same sample twice, so their navigations need different names.
	const suffix = modeLabel ? ` (${modeLabel.toLowerCase()})` : ''

	return (
		<div className='@container flex flex-col gap-(--gap-section)'>
			<header className='flex flex-col gap-1'>
				{modeLabel ? (
					<p className='text-xs font-medium tracking-wide text-primary-ink uppercase'>
						{modeLabel}
					</p>
				) : null}
				<Title className='text-3xl font-semibold tracking-tight'>Component sheet</Title>
				<p className='text-muted-foreground'>
					Colours, type, depth and the first components, as the payment screens will use them.
				</p>
			</header>

			<div className='grid grid-cols-1 items-start gap-(--gap-section) @3xl:grid-cols-2'>
				<div className='@3xl:col-span-2'>
					<Section
						as={level}
						title='Colour tokens'
						description='Read from the browser, so each value is what is really drawn in this mode.'>
						<ul className='grid gap-3 @lg:grid-cols-2 @3xl:grid-cols-3'>
							{SWATCHES.map(swatch => (
								<Swatch key={swatch.token} {...swatch} />
							))}
						</ul>
					</Section>
				</div>

				<Section
					as={level}
					title='Type'
					description='Inter, one family. Money uses tabular figures.'>
					<ul className='flex flex-col gap-3'>
						{TYPE_SCALE.map(row => (
							<li key={row.name} className='flex flex-col gap-0.5'>
								<span className='text-xs text-muted-foreground'>{row.name}</span>
								<span className={row.className}>{row.sample}</span>
							</li>
						))}
					</ul>
				</Section>

				<Section
					as={level}
					title='Money and dates'
					description='The rupee sign renders in Inter. Digits line up in a column. Dates are shown in UTC.'>
					<ul className='flex flex-col gap-2'>
						{MONEY_SAMPLES.map(sample => (
							<li
								key={`${sample.currency}${sample.amount}`}
								className='flex justify-between border-b border-border pb-2 last:border-b-0'>
								<span className='text-muted-foreground'>Amount</span>
								<Amount money={sample} className='text-xl font-semibold' />
							</li>
						))}
					</ul>
					<p className='flex justify-between text-sm'>
						<span className='text-muted-foreground'>Created</span>
						<DateTime iso={SAMPLE_ISO} />
					</p>
				</Section>

				<Section
					as={level}
					title='Depth'
					description='Panels are flat with a hairline border. Only overlays carry a shadow.'>
					<div className='grid grid-cols-2 gap-3'>
						<div className='flex h-20 items-center justify-center rounded-lg bg-muted text-sm'>
							Muted well
						</div>
						<div className='flex h-20 items-center justify-center rounded-lg border border-border text-sm'>
							Background
						</div>
						<div className='flex h-20 items-center justify-center rounded-lg border border-border bg-card text-sm'>
							Card, flat
						</div>
						<div className='flex h-20 items-center justify-center rounded-lg border border-border bg-overlay text-sm shadow-(--shadow-overlay)'>
							Overlay, shadow
						</div>
					</div>
				</Section>

				<Section
					as={level}
					title='Buttons'
					description='Press Tab to move through them. The focus ring shows on the keyboard, not on a click.'>
					<div className='flex flex-wrap items-center gap-3'>
						<Button>Primary</Button>
						<Button variant='secondary'>Secondary</Button>
						<Button variant='ghost'>Ghost</Button>
						<Button variant='danger'>Danger</Button>
					</div>
					<div className='flex flex-wrap items-center gap-3'>
						<Button size='sm'>Small</Button>
						<Button size='sm' variant='secondary'>
							Small
						</Button>
						<Button disabled>Disabled</Button>
						<Button disabled aria-busy='true'>
							<Spinner decorative />
							Saving
						</Button>
					</div>
				</Section>

				<Section
					as={level}
					title='Text fields'
					description='Default, multiline, error and disabled. The first two take typing.'>
					<FieldDemo />
				</Section>

				<Section
					as={level}
					title='Badges'
					description='A soft well, an ink label and an icon. The label always shows, so colour is never alone.'>
					<div className='flex flex-wrap gap-2'>
						<Badge>Void</Badge>
						<Badge tone='info'>Open</Badge>
						<Badge tone='success'>Paid</Badge>
						<Badge tone='warning'>Pending</Badge>
						<Badge tone='danger'>Failed</Badge>
					</div>
				</Section>

				<Section
					as={level}
					title='Status badges'
					description='Every known status of the six kinds, from the real map. An unknown one is neutral with its raw text.'>
					<dl className='flex flex-col gap-3'>
						{STATUS_SAMPLES.map(({ kind, statuses }) => (
							<div key={kind} className='flex flex-col gap-1'>
								<dt className='text-xs font-medium text-muted-foreground capitalize'>{kind}</dt>
								<dd className='flex flex-wrap gap-2'>
									{statuses.map(status => (
										<StatusBadge key={status} kind={kind} status={status} />
									))}
								</dd>
							</div>
						))}
						<div className='flex flex-col gap-1'>
							<dt className='text-xs font-medium text-muted-foreground'>Unknown</dt>
							<dd>
								<StatusBadge kind='payment' status={UNKNOWN_STATUS} />
							</dd>
						</div>
					</dl>
				</Section>

				<Section
					as={level}
					title='Selection controls'
					description='A native select, a checkbox and a switch. Space toggles the last two.'>
					<ControlsDemo />
				</Section>

				<Section
					as={level}
					title='Alerts'
					description='A tinted well, ink text and an icon. Warnings and errors are announced at once.'>
					<Alert tone='info' title='Receipts are emailed'>
						Customers get a receipt as soon as a payment succeeds.
					</Alert>
					<Alert tone='success' title='Refund sent'>
						The money reaches the customer in three to five days.
					</Alert>
					<Alert tone='warning' title='Razorpay is slow'>
						Payments may take longer to confirm.
					</Alert>
					<Alert tone='danger' title='Payment failed'>
						The bank declined the card. Try another card or UPI.
					</Alert>
				</Section>

				<Section
					as={level}
					title='Loading, empty and error'
					description='Every list has these three besides its rows. A spinner always has its word, and the error offers a retry.'>
					<StatesDemo />
				</Section>

				<div className='@3xl:col-span-2'>
					<Section
						as={level}
						title='Page header, table and pagination'
						description='A header with breadcrumbs and actions, a semantic table with a sticky muted header, and page links.'>
						<PageHeader
							as='h2'
							breadcrumbLabel={`Breadcrumb${suffix}`}
							title='Payments'
							description='Every payment across the three gateways.'
							breadcrumbs={[{ label: 'Admin', href: '/design' }, { label: 'Payments' }]}
							actions={<Button variant='secondary'>Export</Button>}
						/>
						<Table aria-label='Sample payments'>
							<TableHeader>
								<TableRow>
									<TableHead>Reference</TableHead>
									<TableHead>Status</TableHead>
									<TableHead className='text-right'>Amount</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<TableRow>
									<TableCell className='font-mono text-xs'>pay_8f31c2</TableCell>
									<TableCell>
										<StatusBadge kind='payment' status='paid' />
									</TableCell>
									<TableCell className='text-right font-medium'>
										<Amount money={{ amount: 12345600, currency: 'INR' }} />
									</TableCell>
								</TableRow>
								<TableRow>
									<TableCell className='font-mono text-xs'>pay_71ab90</TableCell>
									<TableCell>
										<StatusBadge kind='payment' status='pending' />
									</TableCell>
									<TableCell className='text-right font-medium'>
										<Amount money={{ amount: 499900, currency: 'INR' }} />
									</TableCell>
								</TableRow>
								<TableRow>
									<TableCell className='font-mono text-xs'>pay_5d02e7</TableCell>
									<TableCell>
										<StatusBadge kind='payment' status='failed' />
									</TableCell>
									<TableCell className='text-right font-medium'>
										<Amount money={{ amount: 123456, currency: 'USD' }} />
									</TableCell>
								</TableRow>
							</TableBody>
						</Table>
						<Pagination
							page={2}
							totalPages={9}
							label={`Pagination${suffix}`}
							buildHref={page => `/design?page=${page}`}
						/>
					</Section>
				</div>

				<div className='@3xl:col-span-2'>
					<Section
						as={level}
						title='Overlays and tabs'
						description='Dialogs, the drawer and the menu open on the page itself and follow the live theme. Escape closes them and focus returns to the button.'>
						<OverlayDemo />
					</Section>
				</div>

				<Section
					as={level}
					title='Card'
					description='A header, content and a footer, flat on the page.'>
					<Card>
						<CardHeader>
							<CardTitle as={cardLevel}>Invoice INV-2026-0042</CardTitle>
							<CardDescription>Due 20 Dec 2026</CardDescription>
						</CardHeader>
						<CardContent>
							<p className='text-2xl font-semibold tabular-nums'>₹1,23,456.00</p>
						</CardContent>
						<CardFooter>
							<Button size='sm'>Pay now</Button>
							<Button size='sm' variant='ghost'>
								Download
							</Button>
						</CardFooter>
					</Card>
				</Section>

				<Section
					as={level}
					title='Feedback'
					description='A spinner always has its word. Toasts open in the corner of the page and follow the live theme.'>
					<Spinner />
					<ToastDemo />
				</Section>

				<Section
					as={level}
					title='Theme switch'
					description='Live: it changes the whole page, not this panel. Reload to check there is no flash.'>
					<div>
						<ThemeToggle />
					</div>
				</Section>
			</div>
		</div>
	)
}
