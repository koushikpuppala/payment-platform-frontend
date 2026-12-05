/** Stable keys for loading placeholders, `count` of them. A plain list, so no array index sits in a `key`. */
export const placeholderKeys = (count: number): string[] =>
	Array.from({ length: Math.max(0, count) }, (_, index) => `${index}-placeholder`)
