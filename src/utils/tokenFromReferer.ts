/**
 * The `token` of the page a form was posted from, read from the `Referer` header, or an empty string.
 * Without JavaScript the reset and verify forms are the static fallback of their page, which cannot read the address
 * bar's `token`, so they post an empty hidden field and the action reads it from here. The pages send
 * `Referrer-Policy: same-origin`, so the browser gives it to this site only and never to another one.
 */
export const tokenFromReferer = (referer: string | null | undefined): string => {
	if (!referer) return ''

	try {
		return new URL(referer).searchParams.get('token') ?? ''
	} catch {
		return ''
	}
}
