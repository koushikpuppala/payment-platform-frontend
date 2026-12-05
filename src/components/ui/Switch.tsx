import { Description, Field, Label, Switch as HeadlessSwitch } from '@headlessui/react'
import { FieldError } from 'components/ui/FieldError'
import { FIELD_HINT, FIELD_LABEL, FOCUS_RING } from 'constants/styles'
import type { ToggleFieldProps } from 'types/components'
import { classNames } from 'utils/classNames'

/** An on or off setting that takes effect at once. Fully round on purpose: the one shape that is. */
export const Switch = ({
	label,
	description,
	error,
	checked,
	onChange,
	disabled,
	name,
}: ToggleFieldProps) => (
	<Field disabled={disabled} className='flex items-start justify-between gap-4'>
		<div className='flex flex-col gap-0.5'>
			<Label className={classNames(FIELD_LABEL, 'cursor-pointer')}>{label}</Label>
			{description ? <Description className={FIELD_HINT}>{description}</Description> : null}
			{error ? <FieldError>{error}</FieldError> : null}
		</div>
		<HeadlessSwitch
			name={name}
			checked={checked}
			onChange={onChange}
			className={classNames(
				'group inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-input bg-muted',
				'motion-safe:transition-colors data-checked:border-primary data-checked:bg-primary',
				'data-disabled:cursor-not-allowed data-disabled:opacity-50',
				FOCUS_RING,
			)}>
			<span
				aria-hidden='true'
				className='size-4 translate-x-1 rounded-full bg-input motion-safe:transition-transform group-data-checked:translate-x-6 group-data-checked:bg-primary-foreground'
			/>
		</HeadlessSwitch>
	</Field>
)
