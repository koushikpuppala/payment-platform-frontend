/**
 * How many characters a person sees: Unicode code points, not UTF-16 units. One emoji counts as one. The backend
 * counts passwords the same way, so a password both accept or both refuse (spec 0005 AC-1).
 */
export const codePointLength = (value: string): number => [...value].length
