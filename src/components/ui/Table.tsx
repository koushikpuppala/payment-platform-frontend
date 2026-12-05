import type {
	TableCellProps,
	TableHeadProps,
	TableProps,
	TableRowProps,
	TableSectionProps,
} from 'types/components'
import { classNames } from 'utils/classNames'

// Semantic table parts on the card surface. A row is as tall as the density says (`--row-h`) and
// cells have no vertical padding, so a badge or an icon can never make a row grow.

export const Table = ({ className, ...props }: TableProps) => (
	<div className='overflow-x-auto rounded-lg border border-border bg-card'>
		<table className={classNames('w-full border-collapse text-left', className)} {...props} />
	</div>
)

export const TableHeader = ({ className, ...props }: TableSectionProps) => (
	<thead className={classNames('border-b border-border', className)} {...props} />
)

export const TableBody = ({ className, ...props }: TableSectionProps) => (
	<tbody className={className} {...props} />
)

export const TableRow = ({ className, ...props }: TableRowProps) => (
	<tr
		className={classNames('h-(--row-h) border-b border-border last:border-b-0', className)}
		{...props}
	/>
)

/** The header cell. It sticks to the top of a scrolling table and says which way it labels (`scope`). */
export const TableHead = ({ className, scope = 'col', ...props }: TableHeadProps) => (
	<th
		scope={scope}
		className={classNames(
			'sticky top-0 bg-muted px-3 py-0 text-xs font-medium whitespace-nowrap text-muted-foreground first:rounded-tl-lg last:rounded-tr-lg',
			className,
		)}
		{...props}
	/>
)

export const TableCell = ({ className, ...props }: TableCellProps) => (
	<td
		className={classNames('px-3 py-0 align-middle text-sm text-card-foreground', className)}
		{...props}
	/>
)
