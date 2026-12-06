/**
 * A `cookie` request header with some cookies set and some removed, every other cookie kept as it was. `proxy.ts`
 * uses it to hand a freshly renewed token to the page being rendered in the same request (the browser only gets
 * the new cookie after this request, so the page would otherwise still see the old one).
 */
export const withCookies = (
	header: string | null,
	set: Record<string, string>,
	remove: readonly string[] = [],
): string => {
	const kept = (header ?? '')
		.split(';')
		.map(part => part.trim())
		.filter(Boolean)
		.filter(part => {
			const name = part.split('=', 1)[0]?.trim() ?? ''

			return !(name in set) && !remove.includes(name)
		})

	return [...kept, ...Object.entries(set).map(([name, value]) => `${name}=${value}`)].join('; ')
}
