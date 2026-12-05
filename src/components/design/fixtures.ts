import { NAV_ITEMS } from 'constants/navigation'
import { STATUS_TONES } from 'constants/status'
import type { GalleryPage, ShellRow, StatusSample, SwatchSpec, TypeScaleRow } from 'types/design'
import type { Money } from 'types/money'
import type { NavItem, ShellName, ShellUser } from 'types/navigation'
import type { StatusKind } from 'types/status'

// Every colour token with the utility that paints it, in the order of design.md. The classes are
// written out in full on purpose: Tailwind only builds a class it can read. A test keeps this
// list equal to the tokens in globals.css.
export const SWATCHES: SwatchSpec[] = [
	{ token: 'background', role: 'Page background', className: 'bg-background' },
	{ token: 'foreground', role: 'Body text', className: 'bg-foreground' },
	{ token: 'card', role: 'Panels, tables', className: 'bg-card' },
	{ token: 'card-foreground', role: 'Text on a card', className: 'bg-card-foreground' },
	{ token: 'overlay', role: 'Dialogs, menus, popovers, toasts', className: 'bg-overlay' },
	{ token: 'scrim', role: 'Dimmer behind dialogs (60%)', className: 'bg-scrim' },
	{ token: 'muted', role: 'Quiet surface, inset wells', className: 'bg-muted' },
	{ token: 'muted-foreground', role: 'Hints and captions', className: 'bg-muted-foreground' },
	{ token: 'border', role: 'Hairline dividers', className: 'bg-border' },
	{ token: 'input', role: 'Control borders', className: 'bg-input' },
	{ token: 'primary', role: 'Primary action', className: 'bg-primary' },
	{ token: 'primary-foreground', role: 'Text on primary', className: 'bg-primary-foreground' },
	{ token: 'primary-ink', role: 'Link and accent text', className: 'bg-primary-ink' },
	{ token: 'accent', role: 'Hover and selected surface', className: 'bg-accent' },
	{ token: 'accent-foreground', role: 'Text on accent', className: 'bg-accent-foreground' },
	{ token: 'ring', role: 'Focus ring', className: 'bg-ring' },
	{ token: 'success', role: 'Paid, healthy (ink)', className: 'bg-success' },
	{ token: 'success-soft', role: 'Tint behind success', className: 'bg-success-soft' },
	{ token: 'warning', role: 'Pending, degraded (ink)', className: 'bg-warning' },
	{ token: 'warning-soft', role: 'Tint behind warning', className: 'bg-warning-soft' },
	{ token: 'danger', role: 'Failed, down, errors (ink)', className: 'bg-danger' },
	{ token: 'danger-foreground', role: 'Text on filled danger', className: 'bg-danger-foreground' },
	{ token: 'danger-soft', role: 'Tint behind danger', className: 'bg-danger-soft' },
	{ token: 'info', role: 'Created, informational (ink)', className: 'bg-info' },
	{ token: 'info-soft', role: 'Tint behind info', className: 'bg-info-soft' },
]

export const TYPE_SCALE: TypeScaleRow[] = [
	{
		name: 'Page title, 30px',
		className: 'text-3xl font-semibold tracking-tight',
		sample: 'Invoices and payments',
	},
	{ name: 'Heading, 24px', className: 'text-2xl font-semibold', sample: 'Payment received' },
	{ name: 'Title, 20px', className: 'text-xl font-semibold', sample: 'Invoice INV-2026-0042' },
	{ name: 'Lead, 18px', className: 'text-lg', sample: 'Pay in a few taps with a card or UPI.' },
	{
		name: 'Body, 16px or 14px by density',
		className: 'text-(length:--text-body)',
		sample: 'Your payment of the invoice below is processing.',
	},
	{ name: 'Label, 14px medium', className: 'text-sm font-medium', sample: 'Customer email' },
	{
		name: 'Caption, 12px',
		className: 'text-xs text-muted-foreground',
		sample: 'Updated 5 Dec 2026, 11:42 UTC',
	},
]

// Sample amounts: lakhs in rupees, zero, a negative one (a refund) and dollars.
export const MONEY_SAMPLES: Money[] = [
	{ amount: 12345600, currency: 'INR' },
	{ amount: 0, currency: 'INR' },
	{ amount: -1000, currency: 'INR' },
	{ amount: 123456, currency: 'USD' },
]

/** Every known status of every kind, from the real map, plus one the map does not know. */
export const STATUS_SAMPLES: StatusSample[] = [
	...(Object.keys(STATUS_TONES) as StatusKind[]).map(kind => ({
		kind,
		statuses: Object.keys(STATUS_TONES[kind]),
	})),
]

export const UNKNOWN_STATUS = 'chargeback'

export const SAMPLE_ISO = '2026-12-05T11:42:00.000Z'

// A small nav for the drawer demo. The first item points at the gallery itself, so it is marked current.
export const GALLERY_NAV: NavItem[] = [
	{ label: 'Gallery', href: '/design', icon: 'dashboard' },
	{ label: 'Invoices', href: '/invoices', icon: 'invoices' },
	{ label: 'Payments', href: '/payments', icon: 'payments' },
	{ label: 'Gateways', href: '/admin/gateways', icon: 'gateways' },
]

// The gallery shell pages. The first nav item of each shell points at the shell's own gallery path,
// so `aria-current='page'` shows. Names and amounts are made up: no real person, token or key.
export const shellPath = (shell: ShellName) => `/design/shells/${shell}`

export const SHELL_USERS: Record<Exclude<ShellName, 'auth'>, ShellUser> = {
	customer: { name: 'Asha Rao', roleLabel: 'Customer' },
	staff: { name: 'Ravi Menon', roleLabel: 'Support staff' },
	admin: { name: 'Meera Iyer', roleLabel: 'Administrator' },
}

export const shellNav = (shell: Exclude<ShellName, 'auth'>): NavItem[] =>
	NAV_ITEMS[shell].map((item, index) => (index === 0 ? { ...item, href: shellPath(shell) } : item))

export const INVOICE_ROWS: ShellRow[] = [
	{
		reference: 'INV-2026-0042',
		party: 'Annual plan',
		kind: 'invoice',
		status: 'open',
		money: { amount: 12345600, currency: 'INR' },
		iso: '2026-12-20T00:00:00.000Z',
	},
	{
		reference: 'INV-2026-0039',
		party: 'Setup fee',
		kind: 'invoice',
		status: 'paid',
		money: { amount: 499900, currency: 'INR' },
		iso: '2026-12-02T09:30:00.000Z',
	},
	{
		reference: 'INV-2026-0031',
		party: 'Add on seats',
		kind: 'invoice',
		status: 'paid',
		money: { amount: 2500000, currency: 'INR' },
		iso: '2026-11-18T14:05:00.000Z',
	},
	{
		reference: 'INV-2026-0027',
		party: 'Support hours',
		kind: 'invoice',
		status: 'credited',
		money: { amount: 150000, currency: 'INR' },
		iso: '2026-11-04T11:00:00.000Z',
	},
	{
		reference: 'INV-2026-0019',
		party: 'Trial extension',
		kind: 'invoice',
		status: 'void',
		money: { amount: 0, currency: 'INR' },
		iso: '2026-10-21T16:45:00.000Z',
	},
]

export const PAYMENT_ROWS: ShellRow[] = [
	{
		reference: 'pay_8f31c2',
		party: 'Asha Rao',
		kind: 'payment',
		status: 'paid',
		money: { amount: 12345600, currency: 'INR' },
		iso: '2026-12-05T11:42:00.000Z',
	},
	{
		reference: 'pay_71ab90',
		party: 'Kiran Shah',
		kind: 'payment',
		status: 'pending',
		money: { amount: 499900, currency: 'INR' },
		iso: '2026-12-05T10:18:00.000Z',
	},
	{
		reference: 'pay_5d02e7',
		party: 'Northwind Ltd',
		kind: 'payment',
		status: 'failed',
		money: { amount: 123456, currency: 'USD' },
		iso: '2026-12-04T17:03:00.000Z',
	},
	{
		reference: 'pay_3c9a44',
		party: 'Dev Patel',
		kind: 'payment',
		status: 'paid',
		money: { amount: 2500000, currency: 'INR' },
		iso: '2026-12-04T08:51:00.000Z',
	},
	{
		reference: 'pay_1e7b05',
		party: 'Lena Fischer',
		kind: 'payment',
		status: 'cancelled',
		money: { amount: 99900, currency: 'USD' },
		iso: '2026-12-03T13:27:00.000Z',
	},
]

/** The pages of the gallery, linked from its header so a reviewer can walk through them. */
export const GALLERY_PAGES: GalleryPage[] = [
	{ label: 'Customer shell', href: shellPath('customer') },
	{ label: 'Staff shell', href: shellPath('staff') },
	{ label: 'Admin shell', href: shellPath('admin') },
	{ label: 'Sign in shell', href: shellPath('auth') },
	{ label: 'Data table', href: '/design/table' },
]
