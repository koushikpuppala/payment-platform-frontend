'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { ToastViewport } from 'components/ui/ToastViewport'
import type { RootLayoutProps } from 'types/components'
import type { ToastContextType, ToastEntry, ToastType } from 'types/toast'

const DURATION_MS = 5000

const ToastContext = createContext<ToastContextType | undefined>(undefined)

/** A context shares state with every component below it, without passing props down. Use: `const { toast } = useToast()`. */
export const useToast = (): ToastContextType => {
	const context = useContext(ToastContext)

	if (!context) throw new Error('useToast must be used within ToastProvider')

	return context
}

export const ToastProvider = ({ children }: RootLayoutProps) => {
	const [toasts, setToasts] = useState<ToastEntry[]>([])
	const nextId = useRef(0)

	const dismiss = useCallback((id: number) => {
		setToasts(current => current.filter(entry => entry.id !== id))
	}, [])

	const toast = useCallback(
		(message: string, type: ToastType = 'info') => {
			const id = nextId.current++

			setToasts(current => [...current, { id, message, type }])
			setTimeout(() => dismiss(id), DURATION_MS)
		},
		[dismiss],
	)

	const value = useMemo(() => ({ toast }), [toast])

	return (
		<ToastContext.Provider value={value}>
			{children}
			<ToastViewport toasts={toasts} onDismiss={dismiss} />
		</ToastContext.Provider>
	)
}
