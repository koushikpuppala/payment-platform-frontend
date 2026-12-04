import type { ComponentProps, ReactNode } from 'react'
import type { ToastEntry } from './toast'

export type RootLayoutProps = {
	children: ReactNode
}

export type ButtonProps = ComponentProps<'button'> & {
	variant?: 'primary' | 'secondary' | 'danger'
}

export type TextFieldProps = {
	label: string
	name: string
	value: string
	onChange: (value: string) => void
	error?: string
	multiline?: boolean
	disabled?: boolean
}

export type ToastViewportProps = {
	toasts: ToastEntry[]
	onDismiss: (id: number) => void
}

export type StatusRowProps = {
	label: string
	up: boolean
}
