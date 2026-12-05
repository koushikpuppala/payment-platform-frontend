/**
 * The focus ring every interactive element carries. The ring sits 2px off the control in the page
 * colour, so it stays visible on a filled primary button. The `outline-hidden` reset stops the
 * browser drawing its own outline beside the ring, and `focus-visible:` keeps it off mouse clicks.
 */
export const FOCUS_RING =
	'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

/** Text input, textarea and select share one look: a visible `input` coloured border on the card surface. */
export const FIELD_CONTROL = [
	'w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground',
	'disabled:cursor-not-allowed disabled:opacity-50 data-invalid:border-danger',
	FOCUS_RING,
].join(' ')

export const FIELD_LABEL = 'text-sm font-medium text-foreground data-disabled:opacity-50'

export const FIELD_HINT = 'text-sm text-muted-foreground'

/** A link in the navigation: the current page (`aria-current`) shows on the accent surface. */
export const NAV_LINK = [
	'flex h-(--control-h) items-center gap-3 rounded-md px-3 text-sm font-medium text-foreground',
	'motion-safe:transition-colors hover:bg-accent hover:text-accent-foreground',
	'aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground',
	FOCUS_RING,
].join(' ')
