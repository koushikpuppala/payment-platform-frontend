import type { CardProps, CardTitleProps } from 'types/components'
import { classNames } from 'utils/classNames'

// Panels are flat: a hairline border and no shadow, in both modes. In dark the card is lighter than the page.
export const Card = ({ className, ...props }: CardProps) => (
	<div
		className={classNames(
			'rounded-lg border border-border bg-card text-card-foreground',
			className,
		)}
		{...props}
	/>
)

export const CardHeader = ({ className, ...props }: CardProps) => (
	<div className={classNames('flex flex-col gap-1 p-(--pad-card)', className)} {...props} />
)

export const CardTitle = ({ as: Heading = 'h3', className, ...props }: CardTitleProps) => (
	<Heading className={classNames('text-lg font-semibold', className)} {...props} />
)

export const CardDescription = ({ className, ...props }: CardProps) => (
	<div className={classNames('text-sm text-muted-foreground', className)} {...props} />
)

export const CardContent = ({ className, ...props }: CardProps) => (
	<div className={classNames('px-(--pad-card) pb-(--pad-card)', className)} {...props} />
)

export const CardFooter = ({ className, ...props }: CardProps) => (
	<div
		className={classNames(
			'flex items-center gap-2 border-t border-border p-(--pad-card)',
			className,
		)}
		{...props}
	/>
)
