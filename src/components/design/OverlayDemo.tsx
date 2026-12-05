'use client'

import { useState } from 'react'
import { GALLERY_NAV } from 'components/design/fixtures'
import { Button } from 'components/ui/Button'
import { ConfirmDialog } from 'components/ui/ConfirmDialog'
import { DropdownMenu } from 'components/ui/DropdownMenu'
import { NavDrawer } from 'components/ui/NavDrawer'
import { Tabs } from 'components/ui/Tabs'
import { Tooltip } from 'components/ui/Tooltip'

const TABS = [
	{
		id: 'attempts',
		label: 'Attempts',
		content: <p className='text-sm'>Three attempts, the last succeeded.</p>,
	},
	{ id: 'refunds', label: 'Refunds', content: <p className='text-sm'>No refunds yet.</p> },
	{
		id: 'audit',
		label: 'Audit log',
		content: <p className='text-sm'>Five events, newest first.</p>,
	},
]

/** The overlays, live. They open on the page itself, so they follow the live theme, not their panel. */
export const OverlayDemo = () => {
	const [dialog, setDialog] = useState(false)
	const [danger, setDanger] = useState(false)
	const [drawer, setDrawer] = useState(false)

	return (
		<div className='flex flex-col gap-4'>
			<div className='flex flex-wrap items-center gap-3'>
				<Button variant='secondary' onClick={() => setDialog(true)}>
					Open dialog
				</Button>
				<Button variant='secondary' onClick={() => setDanger(true)}>
					Open danger dialog
				</Button>
				<Button variant='secondary' onClick={() => setDrawer(true)}>
					Open menu drawer
				</Button>
				<DropdownMenu
					label='Actions'
					items={[
						{ label: 'Retry payment', onSelect: () => {} },
						{ label: 'View invoice', href: '/design' },
						{ label: 'Cancel payment', onSelect: () => {}, tone: 'danger' },
					]}
				/>
				<Tooltip content='Copies the payment reference'>
					<Button variant='ghost'>Hover or focus me</Button>
				</Tooltip>
			</div>
			<Tabs label='Payment details' tabs={TABS} />
			<ConfirmDialog
				open={dialog}
				onClose={() => setDialog(false)}
				title='Send the receipt again?'
				description='The customer gets another email with the receipt.'
				confirmLabel='Send receipt'
				onConfirm={() => setDialog(false)}
			/>
			<ConfirmDialog
				open={danger}
				onClose={() => setDanger(false)}
				title='Refund this payment?'
				description='The customer is paid back in full. This cannot be undone.'
				confirmLabel='Refund'
				tone='danger'
				onConfirm={() => setDanger(false)}
			/>
			<NavDrawer items={GALLERY_NAV} open={drawer} onOpenChange={setDrawer} />
		</div>
	)
}
