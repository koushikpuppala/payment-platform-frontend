import type { LabelledColumn } from 'types/dataTable'

/**
 * The words that name a column: its header when the header is plain text, otherwise its id. A
 * header can be a function (a custom heading), and turning a function into text gives its source
 * code, which must never reach a screen reader or a card label.
 */
export const columnLabel = ({ id, columnDef }: LabelledColumn): string =>
	typeof columnDef.header === 'string' && columnDef.header.trim() !== '' ? columnDef.header : id
