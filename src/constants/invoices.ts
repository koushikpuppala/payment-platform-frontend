import type { InvoiceStatus } from 'types/invoice'

/** What the invoice list may sort by. The names are the backend's, and a leading `-` means descending. */
export const INVOICE_SORTABLE = ['issuedAt', 'dueAt', 'number'] as const

/** The query parameters the invoice list accepts besides paging and sort. */
export const INVOICE_FILTER_IDS = ['status'] as const

export const INVOICE_STATUSES: readonly InvoiceStatus[] = ['OPEN', 'PAID', 'VOID', 'CREDITED']
