import type { AmountProps } from 'types/components'
import { classNames } from 'utils/classNames'
import { formatMoney } from 'utils/formatMoney'

/** Money in tabular figures, so digits line up in a column. Right align it in a table. */
export const Amount = ({ money, className }: AmountProps) => (
	<span className={classNames('tabular-nums', className)}>{formatMoney(money)}</span>
)
