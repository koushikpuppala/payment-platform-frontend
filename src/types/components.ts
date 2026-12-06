import type { ComponentProps, ReactElement, ReactNode } from 'react'
import type { Money } from './money'
import type { DemoPayment } from './design'
import type { Breadcrumb, IconName, NavItem, ShellName, ShellUser } from './navigation'
import type { StatusKind, Tone } from './status'
import type { ResolvedTheme } from './theme'
import type { ToastEntry } from './toast'

export type RootLayoutProps = {
	children: ReactNode
}

export type ButtonProps = ComponentProps<'button'> & {
	variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
	/** `sm` is a fixed 32px. `md` follows the density (`--control-h`). */
	size?: 'sm' | 'md'
	/** Gives the button's look to its one child (a link, say) instead of rendering a `<button>`. */
	asChild?: boolean
}

/** The one child of an `asChild` button: anything that takes a class name. */
export type ClassNameChildProps = {
	className?: string
}

export type SpinnerProps = {
	/** The visible word next to the icon. */
	label?: string
	/** Inside a button the icon is decoration and the button's own text says what is happening. */
	decorative?: boolean
}

export type TextFieldProps = {
	label: string
	name: string
	/** The input type. Defaults to `text`. */
	type?: 'text' | 'email' | 'password'
	value: string
	onChange: (value: string) => void
	error?: string
	/** Help text under the label. */
	description?: string
	multiline?: boolean
	disabled?: boolean
	/** The browser autofill hint: `email`, `current-password`, `new-password`, `name`. */
	autoComplete?: string
	/** The keyboard a phone shows, such as `decimal` for an amount. */
	inputMode?: 'text' | 'numeric' | 'decimal'
}

export type InputProps = ComponentProps<'input'> & {
	/** Draws the error border and sets `aria-invalid`. */
	invalid?: boolean
}

export type TextareaProps = ComponentProps<'textarea'> & {
	invalid?: boolean
}

export type SelectOption = {
	value: string
	label: string
}

export type SelectProps = {
	label: string
	name?: string
	value: string
	onChange: (value: string) => void
	options: SelectOption[]
	error?: string
	description?: string
	disabled?: boolean
}

export type ToggleFieldProps = {
	label: string
	description?: string
	error?: string
	checked: boolean
	onChange: (checked: boolean) => void
	disabled?: boolean
	name?: string
	/** What the form posts when checked. A native checkbox posts `on`; a filter posts `true`. */
	value?: string
}

export type FieldErrorProps = {
	children: ReactNode
}

export type ToastViewportProps = {
	toasts: ToastEntry[]
	onDismiss: (id: number) => void
}

export type StatusRowProps = {
	label: string
	up: boolean
}

export type BadgeProps = {
	/** Defaults to neutral. */
	tone?: Tone
	/** The text label. It is always shown, next to the icon of the tone. */
	children: ReactNode
}

export type CardProps = ComponentProps<'div'>

export type CardTitleProps = ComponentProps<'h3'> & {
	/** The heading level, so a card never breaks the order of the page. Defaults to `h3`. */
	as?: 'h2' | 'h3' | 'h4'
}

export type ThemePanelProps = {
	theme: ResolvedTheme
	children: ReactNode
	className?: string
}

export type SwatchProps = {
	token: string
	role: string
	className: string
}

export type SheetBodyProps = {
	/** `h1` when the sheet is the whole page, `h2` when the page already has its own title. */
	titleLevel: 'h1' | 'h2'
	/** A small line above the title that names the mode, when two sheets share a page. */
	modeLabel?: string
}

export type ComponentSheetProps = {
	/** The search params of the page. Read inside `Suspense`, because they are request data. */
	searchParams: Promise<Record<string, string | string[] | undefined>>
}

export type SectionProps = {
	title: string
	description?: string
	/** The heading level of the section title. */
	as: 'h2' | 'h3'
	children: ReactNode
}

export type AmountProps = {
	money: Money
	className?: string
}

export type DateTimeProps = {
	/** An ISO 8601 UTC string from the API. */
	iso: string
}

export type StatusBadgeProps = {
	kind: StatusKind
	/** The status string from the API. Letter case does not matter. */
	status: string
}

export type ConfirmDialogProps = {
	open: boolean
	/** Called on Escape, on a click outside and on Cancel. */
	onClose: () => void
	title: string
	description: string
	confirmLabel: string
	cancelLabel?: string
	/** `danger` makes the confirm button red, for an action that cannot be undone. */
	tone?: 'default' | 'danger'
	/** Called when the person confirms. The caller closes the dialog, so it can wait for a request first. */
	onConfirm: () => void
}

export type MenuItemSpec = {
	label: string
	/** A link. Give this or `onSelect`. */
	href?: string
	onSelect?: () => void
	tone?: 'default' | 'danger'
}

export type DropdownMenuProps = {
	/** The text of the button that opens the menu. */
	label: string
	items: MenuItemSpec[]
}

export type TabSpec = {
	id: string
	label: string
	content: ReactNode
}

export type TabsProps = {
	/** Names the tab list for screen readers. */
	label: string
	tabs: TabSpec[]
}

export type TooltipTriggerProps = {
	'aria-describedby'?: string
}

export type TooltipProps = {
	/** A short hint. Never the only copy of something important. */
	content: string
	/** The one element the tooltip describes. It must be focusable. */
	children: ReactElement<TooltipTriggerProps>
}

export type NavDrawerProps = {
	items: NavItem[]
	open: boolean
	onOpenChange: (open: boolean) => void
}

export type NavIconProps = {
	name: IconName
}

export type AlertProps = {
	/** Defaults to info. */
	tone?: Exclude<Tone, 'neutral'>
	title: string
	children?: ReactNode
}

export type SkeletonProps = {
	/** Size it with classes, for example `h-4 w-32`. */
	className?: string
}

export type EmptyStateProps = {
	title: string
	description?: string
	/** One next step, usually a button or a link. */
	action?: ReactNode
}

export type ErrorStateProps = {
	title?: string
	message: string
	/** Always offered. The caller decides what retrying means. */
	onRetry: () => void
}

export type PageHeaderProps = {
	title: string
	description?: string
	actions?: ReactNode
	breadcrumbs?: Breadcrumb[]
	/** `h1` for a page. A header drawn inside a gallery panel uses `h2`, so the page keeps one `h1`. */
	as?: 'h1' | 'h2'
	/** Names the breadcrumb navigation. Defaults to `Breadcrumb`. */
	breadcrumbLabel?: string
}

export type TableProps = ComponentProps<'table'>
export type TableSectionProps = ComponentProps<'tbody'>
export type TableRowProps = ComponentProps<'tr'>
export type TableHeadProps = ComponentProps<'th'>
export type TableCellProps = ComponentProps<'td'>

export type PaginationProps = {
	/** The current page, from 1. */
	page: number
	totalPages: number
	/** The address of a page. Real links, so a list can be shared and opened in a new tab. */
	buildHref: (page: number) => string
	/** Given, a plain click is handled here (for example `router.replace`) and a modified click still opens the link. */
	onNavigate?: (page: number) => void
	/** Names the navigation. Give each one on a page its own name when there are several. */
	label?: string
}

export type ShellProps = {
	navItems: NavItem[]
	/**
	 * The signed in user's menu, drawn by the layout (`UserMenu` inside `Suspense`). A slot, not a user object, so a
	 * shell holds no session logic and the rest of the page does not wait for the user to load.
	 */
	userMenu: ReactNode
	children: ReactNode
}

export type SidebarShellProps = ShellProps & {
	/** Names the area next to the wordmark, for example `Staff`. */
	areaLabel: string
}

export type NavLinksProps = {
	items: NavItem[]
	orientation: 'horizontal' | 'vertical'
}

export type MobileNavProps = {
	items: NavItem[]
}

export type UserBadgeProps = {
	user: ShellUser
}

export type AvatarProps = {
	name: string
}

export type ShellFixtureProps = {
	shell: ShellName
}

export type ShellDemoBodyProps = {
	shell: Exclude<ShellName, 'auth'>
}

export type ShellRouteProps = {
	/** The route params. Read inside `Suspense`, because they are URL data. */
	params: Promise<{ shell: string }>
}

export type PaymentsDemoTableProps = {
	rows: DemoPayment[]
	totalCount: number
}

export type TableDemoProps = {
	/** The search params of the page. Read inside `Suspense`, because they are request data. */
	searchParams: Promise<Record<string, string | string[] | undefined>>
}

export type SignInFormProps = {
	/** The page to go to after signing in, already checked by `safeNextPath`. Empty means the role's landing page. */
	next: string
	/** True when the visitor was sent here because their account was suspended. */
	suspended: boolean
}
