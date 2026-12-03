export type ToastType = 'success' | 'error' | 'info'

export type ToastEntry = {
	id: number
	message: string
	type: ToastType
}

export type ToastContextType = {
	/** Shows a message for a few seconds. */
	toast: (message: string, type?: ToastType) => void
}
