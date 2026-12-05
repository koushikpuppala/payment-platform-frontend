import { Children, cloneElement, isValidElement } from 'react'
import { FOCUS_RING } from 'constants/styles'
import type { ButtonProps, ClassNameChildProps } from 'types/components'
import { classNames } from 'utils/classNames'

const VARIANTS = {
	primary: 'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80',
	secondary:
		'border border-input bg-card text-foreground hover:bg-accent hover:text-accent-foreground',
	ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
	danger: 'bg-danger text-danger-foreground hover:bg-danger/90 active:bg-danger/80',
} as const

const SIZES = {
	sm: 'h-8 px-3',
	md: 'h-(--control-h) px-4',
} as const

/**
 * Loading is composed by the caller, there is no loading prop:
 * `<Button disabled aria-busy><Spinner decorative /> Saving</Button>`. The label stays.
 */
export const Button = ({
	variant = 'primary',
	size = 'md',
	asChild = false,
	className,
	type = 'button',
	children,
	...props
}: ButtonProps) => {
	const classes = classNames(
		'inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap',
		'motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-50',
		FOCUS_RING,
		VARIANTS[variant],
		SIZES[size],
		className,
	)
	const child = asChild ? Children.only(children) : null

	if (isValidElement<ClassNameChildProps>(child)) {
		return cloneElement(child, { ...props, className: classNames(classes, child.props.className) })
	}

	return (
		<button type={type} className={classes} {...props}>
			{children}
		</button>
	)
}
