/** 'in_progress' becomes 'In progress': sentence case, underscores turned into spaces. */
export const statusLabel = (status: string): string => {
	const text = status.replace(/_/g, ' ').trim().toLowerCase()

	return text.charAt(0).toUpperCase() + text.slice(1)
}
