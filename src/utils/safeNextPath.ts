import { isProtectedPath } from 'utils/isProtectedPath'

// A control character (below space, or delete) could split a header or hide text in a link.
const hasControlCharacter = (value: string): boolean =>
	[...value].some(character => {
		const code = character.codePointAt(0) ?? 0

		return code <= 0x1f || code === 0x7f
	})

// The path part of a value, without its query or fragment.
const pathPart = (value: string): string => value.split(/[?#]/, 1)[0] ?? ''

// One spelling that is safe to send a browser to: starts with a single slash, stays on this site, has no tricks.
const isSafeSpelling = (value: string): boolean => {
	if (!value.startsWith('/') || value.startsWith('//')) return false
	if (value.includes('//') || value.includes('\\') || hasControlCharacter(value)) return false

	// A colon before the first slash would make a scheme such as `javascript:`. Starting with `/` rules it out,
	// the check stays so a later change to the first rule cannot reopen it.
	const colon = value.indexOf(':')
	const slash = value.indexOf('/')

	return colon === -1 || colon > slash
}

/**
 * The `next` value of a sign in link, if it is safe to send the browser there, else null (the caller then uses the
 * role's landing page). Honoured only when both the raw value and its decoded form stay on this site and point
 * into a protected area. Spec 0005 AC-19: this is a redirect target, so an open redirect here would send a person
 * who just signed in to another site.
 */
export const safeNextPath = (value: string | null | undefined): string | null => {
	if (!value) return null

	let decoded: string

	try {
		decoded = decodeURIComponent(value)
	} catch {
		return null
	}

	if (!isSafeSpelling(value) || !isSafeSpelling(decoded)) return null
	if (!isProtectedPath(pathPart(value)) || !isProtectedPath(pathPart(decoded))) return null

	return value
}
