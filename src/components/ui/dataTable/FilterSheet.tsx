import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import type { RowData } from '@tanstack/react-table'
import { SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from 'components/ui/Button'
import type { FilterControlsProps } from 'types/dataTable'
import { FilterControls } from './FilterControls'

/** On a phone the filters wait in a bottom sheet behind one button. */
export const FilterSheet = <TData extends RowData>(props: FilterControlsProps<TData>) => {
	const [open, setOpen] = useState(false)
	const { state, options } = props

	if (!options.filters?.length && options.disableDateRange) return null

	return (
		<>
			<Button variant='secondary' onClick={() => setOpen(true)}>
				<SlidersHorizontal aria-hidden='true' className='size-4' />
				Filters
			</Button>
			<Dialog open={open} onClose={setOpen} className='relative z-50'>
				<DialogBackdrop
					transition
					className='fixed inset-0 bg-scrim/60 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-out data-closed:opacity-0'
				/>
				<div className='fixed inset-0 flex items-end'>
					<DialogPanel
						transition
						className='flex max-h-[90dvh] w-full flex-col gap-4 overflow-y-auto rounded-t-lg border-t border-border bg-overlay p-4 text-foreground shadow-(--shadow-overlay) motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out data-closed:translate-y-full'>
						<div className='flex items-center justify-between gap-2'>
							<DialogTitle className='text-lg font-semibold'>Filters</DialogTitle>
							<Button
								variant='ghost'
								className='w-(--control-h) px-0'
								aria-label='Close filters'
								onClick={() => setOpen(false)}>
								<X aria-hidden='true' className='size-5' />
							</Button>
						</div>
						<FilterControls state={state} options={options} />
						<div className='flex gap-2'>
							{state.hasActiveFilters ? (
								<Button variant='secondary' className='flex-1' onClick={state.clear}>
									Reset filters
								</Button>
							) : null}
							<Button className='flex-1' onClick={() => setOpen(false)}>
								Show results
							</Button>
						</div>
					</DialogPanel>
				</div>
			</Dialog>
		</>
	)
}
