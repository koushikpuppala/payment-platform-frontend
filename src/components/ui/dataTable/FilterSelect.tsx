import { Select } from 'components/ui/Select'
import type { FilterSelectProps } from 'types/dataTable'
import { ClearFilterButton } from './ClearFilterButton'

/** One filter of the toolbar: a select, and a clear button once something is chosen. */
export const FilterSelect = ({ filter, value, onChange }: FilterSelectProps) => (
	<div className='flex w-full items-end gap-1 md:w-52'>
		<div className='min-w-0 flex-1'>
			<Select label={filter.label} value={value} options={filter.options} onChange={onChange} />
		</div>
		{value !== '' ? <ClearFilterButton label={filter.label} onClick={() => onChange('')} /> : null}
	</div>
)
