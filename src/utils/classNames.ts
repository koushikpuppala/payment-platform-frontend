/** Joins class names, skipping anything falsy: classNames('a', isOn && 'b') */
export const classNames = (...names: Array<string | false | null | undefined>): string =>
	names.filter(Boolean).join(' ')
