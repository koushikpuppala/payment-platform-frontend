'use client'

import { useState } from 'react'
import { Button } from 'components/ui/Button'
import type { NoteItemProps } from 'types/components'
import { formatDate } from 'utils/formatDate'
import { NoteForm } from './NoteForm'

export const NoteItem = ({ note, onUpdate, onDelete }: NoteItemProps) => {
	const [editing, setEditing] = useState(false)

	if (editing)
		return (
			<li className='rounded-md border border-foreground/20 p-4'>
				<NoteForm
					submitLabel='Save changes'
					initialValues={{ title: note.title, content: note.content ?? '' }}
					onCancel={() => setEditing(false)}
					onSubmit={async values => {
						const saved = await onUpdate(note.id, values)

						if (saved) setEditing(false)

						return saved
					}}
				/>
			</li>
		)

	return (
		<li className='flex items-start justify-between gap-4 rounded-md border border-foreground/20 p-4'>
			<div className='min-w-0'>
				<h3 className='font-medium'>{note.title}</h3>
				{note.content ? (
					<p className='mt-1 whitespace-pre-wrap text-sm text-foreground/80'>{note.content}</p>
				) : null}
				<p className='mt-2 text-xs text-foreground/60'>{formatDate(note.createdAt)} UTC</p>
			</div>
			<div className='flex shrink-0 gap-2'>
				<Button variant='secondary' onClick={() => setEditing(true)}>
					Edit
				</Button>
				<Button variant='danger' onClick={() => onDelete(note.id)}>
					Delete
				</Button>
			</div>
		</li>
	)
}
