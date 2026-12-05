import { Description, Field, Label, Select as HeadlessSelect } from '@headlessui/react'
import { ChevronDown } from 'lucide-react'
import { FieldError } from 'components/ui/FieldError'
import { FIELD_CONTROL, FIELD_HINT, FIELD_LABEL } from 'constants/styles'
import type { SelectProps } from 'types/components'
import { classNames } from 'utils/classNames'

/** A styled native select: every phone and screen reader already knows how to use it. */
export const Select = ({
	label,
	name,
	value,
	onChange,
	options,
	error,
	description,
	disabled,
}: SelectProps) => (
	<Field disabled={disabled} className='flex flex-col gap-1'>
		<Label className={FIELD_LABEL}>{label}</Label>
		{description ? <Description className={FIELD_HINT}>{description}</Description> : null}
		<div className='relative'>
			<HeadlessSelect
				name={name}
				value={value}
				invalid={Boolean(error)}
				onChange={event => onChange(event.target.value)}
				className={classNames(FIELD_CONTROL, 'h-(--control-h) appearance-none pr-12')}>
				{options.map(option => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</HeadlessSelect>
			<ChevronDown
				aria-hidden='true'
				className='pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground'
			/>
		</div>
		{error ? <FieldError>{error}</FieldError> : null}
	</Field>
)
