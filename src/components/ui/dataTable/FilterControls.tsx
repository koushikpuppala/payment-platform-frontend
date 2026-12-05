import type { RowData } from '@tanstack/react-table'
import type { FilterControlsProps } from 'types/dataTable'
import { DateRange } from './DateRange'
import { FilterSelect } from './FilterSelect'

/** The page's own filters and the date range. Used by the toolbar and by the phone sheet. */
export const FilterControls = <TData extends RowData>({
	state,
	options,
}: FilterControlsProps<TData>) => (
	<>
		{options.filters?.map(filter => (
			<FilterSelect
				key={filter.id}
				filter={filter}
				value={state.filterValues[filter.id] ?? ''}
				onChange={value => state.setFilter(filter.id, value)}
			/>
		))}
		{options.disableDateRange ? null : (
			<DateRange from={state.from} to={state.to} onChange={state.setDates} />
		)}
	</>
)
