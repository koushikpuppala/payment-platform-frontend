import type { ButtonProps } from 'types/components'
import { classNames } from 'utils/classNames'

const VARIANTS = {
	primary: 'bg-foreground text-background hover:opacity-90',
	secondary: 'border border-foreground/30 hover:bg-foreground/10',
	danger: 'border border-red-600/60 text-red-600 hover:bg-red-600/10',
} as const

export const Button = ({
	variant = 'primary',
	className,
	type = 'button',
	...props
}: ButtonProps) => (
	<button
		type={type}
		className={classNames(
			'rounded-md px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground',
			VARIANTS[variant],
			className,
		)}
		{...props}
	/>
)
