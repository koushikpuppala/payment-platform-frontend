import { getNotes } from 'actions/notes/getNotes'
import { NotesView } from './NotesView'

/** A server component: it runs on the server, loads the data, and hands it to the client component. */
export const NotesLoader = async () => {
	const response = await getNotes()

	return (
		<NotesView
			notes={response.result ?? []}
			error={response.error ? response.message : undefined}
		/>
	)
}
