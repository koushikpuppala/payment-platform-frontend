import type { ComponentProps, ReactNode } from 'react'
import type { Note, NoteFormValues } from './notes'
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

export type NoteFormProps = {
	initialValues?: NoteFormValues
	submitLabel: string
	/** Resolves true when the note was saved, so the form knows whether to clear itself. */
	onSubmit: (values: NoteFormValues) => Promise<boolean>
	onCancel?: () => void
}

export type NoteItemProps = {
	note: Note
	onUpdate: (id: string, values: NoteFormValues) => Promise<boolean>
	onDelete: (id: string) => Promise<void>
}

export type NotesViewProps = {
	notes: Note[]
	/** Set when the API could not be reached, so the page can say so instead of showing an empty list. */
	error?: string
}
