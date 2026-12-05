/** What the person picked. `system` follows the device setting. */
export type ThemePreference = 'light' | 'dark' | 'system'

/** What is drawn on the page. */
export type ResolvedTheme = 'light' | 'dark'

export type ThemeListener = () => void
