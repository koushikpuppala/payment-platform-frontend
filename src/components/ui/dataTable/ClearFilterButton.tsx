import { X } from 'lucide-react'
import { Button } from 'components/ui/Button'
import type { ClearFilterButtonProps } from 'types/dataTable'

export const ClearFilterButton = ({ label, onClick }: ClearFilterButtonProps) => (
	<Button
		variant='ghost'
		className='w-(--control-h) shrink-0 px-0'
		aria-label={`Clear ${label}`}
		onClick={onClick}>
		<X aria-hidden='true' className='size-4' />
	</Button>
)
