import { Field, Label } from '@headlessui/react'
import { Input } from 'components/ui/Input'
import { FIELD_LABEL } from 'constants/styles'
import type { DateRangeProps } from 'types/dataTable'
import { shiftDay } from 'utils/shiftDay'

/**
 * Two native date inputs. They hold `YYYY-MM-DD`, which is also what goes in the address bar.
 * `from` must be before `to` (parseListQuery drops a pair that is not), so each input's limit is the
 * day beside the other one and the picker cannot make a pair the backend call would ignore.
 */
export const DateRange = ({ from, to, onChange }: DateRangeProps) => (
	<div className='flex w-full gap-3 md:w-auto'>
		<Field className='flex min-w-0 flex-1 flex-col gap-1'>
			<Label className={FIELD_LABEL}>From</Label>
			<Input
				type='date'
				value={from}
				max={to ? shiftDay(to, -1) : undefined}
				onChange={event => onChange(event.target.value, to)}
			/>
		</Field>
		<Field className='flex min-w-0 flex-1 flex-col gap-1'>
			<Label className={FIELD_LABEL}>To</Label>
			<Input
				type='date'
				value={to}
				min={from ? shiftDay(from, 1) : undefined}
				onChange={event => onChange(from, event.target.value)}
			/>
		</Field>
	</div>
)
