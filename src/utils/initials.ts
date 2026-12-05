// A letter on screen can be several code units (an emoji, a flag, a letter with a combining mark),
// so the first letter of a word is its first grapheme, not its first UTF-16 unit.
const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' })

const firstLetter = (word: string): string =>
	graphemes.segment(word)[Symbol.iterator]().next().value?.segment ?? ''

/** 'Asha Rao' becomes 'AR', 'asha' becomes 'A'. At most two letters, and '?' when there is no name. */
export const initials = (name: string): string => {
	const letters = name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map(word => firstLetter(word).toUpperCase())

	return letters.join('') || '?'
}
