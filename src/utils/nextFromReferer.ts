/**
 * The `next` value of the page a form was posted from, read from the `Referer` header, or null.
 * Without JavaScript the sign in form is the static fallback of its page, which cannot know the address bar's
 * `next`, so it posts without the hidden field and the action reads it from here. The value is only a candidate:
 * the caller must still pass it through `safeNextPath`. A missing, broken or unrelated referer gives null.
 */
export const nextFromReferer = (referer: string | null | undefined): string | null => {
	if (!referer) return null

	try {
		return new URL(referer).searchParams.get('next')
	} catch {
		return null
	}
}
