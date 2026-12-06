import { requireUser } from 'actions/auth/requireUser'
import { getInvoice } from 'actions/invoices/getInvoice'
import { SessionUnavailable } from 'components/auth/SessionUnavailable'
import { InvoiceDetailView } from 'components/invoices/InvoiceDetailView'
import { InvoicesUnavailable } from 'components/invoices/InvoicesUnavailable'
import { notFound } from 'next/navigation'

const InvoicePage = async ({ params }: PageProps<'/invoices/[id]'>) => {
	// The check lives in the page, as its first step (spec 0005 AC-19). `params` is awaited only after it.
	const user = await requireUser({ roles: ['customer'] })

	if (!user) return <SessionUnavailable />

	const { id } = await params
	const outcome = await getInvoice(id)

	// Another customer's invoice, a missing one and a malformed id all end here, with no data (spec 0006 child 0001 AC-8).
	if (!outcome.ok && outcome.code === 'NOT_FOUND') notFound()

	if (!outcome.ok) return <InvoicesUnavailable />

	// Made here, after the sign in check has made this render dynamic: one key per render, so a double click
	// or a retry of the same page is one payment (spec 0006 child 0002, AC-8).
	return <InvoiceDetailView invoice={outcome.result} idempotencyKey={crypto.randomUUID()} />
}

export default InvoicePage
