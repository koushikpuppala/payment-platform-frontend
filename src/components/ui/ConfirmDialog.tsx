'use client'

import { Description, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { Button } from 'components/ui/Button'
import type { ConfirmDialogProps } from 'types/components'
import { classNames } from 'utils/classNames'

// Overlays open and close in 200ms with opacity and transform only, and not at all when the
// person asked for reduced motion (no motion-safe: means no transition, so Headless UI unmounts at once).
const ENTER_EXIT = 'motion-safe:duration-200 motion-safe:ease-out data-closed:opacity-0'

/**
 * Asks before something that matters. An alert dialog: focus is trapped inside, Escape closes it,
 * and focus returns to the button that opened it. Cancel comes first, so it has the focus.
 */
export const ConfirmDialog = ({
	open,
	onClose,
	title,
	description,
	confirmLabel,
	cancelLabel = 'Cancel',
	tone = 'default',
	onConfirm,
}: ConfirmDialogProps) => (
	<Dialog open={open} onClose={onClose} role='alertdialog' className='relative z-50'>
		<DialogBackdrop
			transition
			className={classNames('fixed inset-0 bg-scrim/60 motion-safe:transition-opacity', ENTER_EXIT)}
		/>
		<div className='fixed inset-0 flex items-center justify-center p-4'>
			<DialogPanel
				transition
				className={classNames(
					'flex w-full max-w-md flex-col gap-4 rounded-lg border border-border bg-overlay p-6 text-foreground shadow-(--shadow-overlay) motion-safe:transition-[opacity,transform]',
					ENTER_EXIT,
					'data-closed:scale-95',
				)}>
				<div className='flex flex-col gap-2'>
					<DialogTitle className='text-lg font-semibold'>{title}</DialogTitle>
					<Description className='text-sm text-muted-foreground'>{description}</Description>
				</div>
				<div className='flex justify-end gap-2'>
					<Button variant='secondary' onClick={onClose} data-autofocus>
						{cancelLabel}
					</Button>
					<Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm}>
						{confirmLabel}
					</Button>
				</div>
			</DialogPanel>
		</div>
	</Dialog>
)
