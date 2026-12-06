import { Checkbox as HeadlessCheckbox, Description, Field, Label } from '@headlessui/react'
import { Check } from 'lucide-react'
import { FieldError } from 'components/ui/FieldError'
import { FIELD_HINT, FIELD_LABEL, FOCUS_RING } from 'constants/styles'
import type { ToggleFieldProps } from 'types/components'
import { classNames } from 'utils/classNames'

export const Checkbox = ({
	label,
	description,
	error,
	checked,
	onChange,
	disabled,
	name,
	value,
}: ToggleFieldProps) => (
	<Field disabled={disabled} className='flex items-start gap-3'>
		<HeadlessCheckbox
			name={name}
			value={value}
			checked={checked}
			onChange={onChange}
			aria-invalid={error ? true : undefined}
			data-invalid={error ? '' : undefined}
			className={classNames(
				'group mt-0.5 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md border border-input bg-card',
				'motion-safe:transition-colors data-checked:border-primary data-checked:bg-primary',
				'data-invalid:border-danger data-disabled:cursor-not-allowed data-disabled:opacity-50',
				FOCUS_RING,
			)}>
			<Check
				aria-hidden='true'
				className='size-3.5 text-primary-foreground opacity-0 group-data-checked:opacity-100'
			/>
		</HeadlessCheckbox>
		<div className='flex flex-col gap-0.5'>
			<Label className={classNames(FIELD_LABEL, 'cursor-pointer')}>{label}</Label>
			{description ? <Description className={FIELD_HINT}>{description}</Description> : null}
			{error ? <FieldError>{error}</FieldError> : null}
		</div>
	</Field>
)
