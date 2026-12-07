/** The first characters of an id, enough to tell two jobs apart on a screen. The full id stays in the address. */
export const shortId = (id: string): string => id.slice(0, 8)
