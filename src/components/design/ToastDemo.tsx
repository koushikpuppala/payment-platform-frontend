'use client'

import { Button } from 'components/ui/Button'
import { useToast } from 'contexts/ToastContext'

/** Opens the real toast. It is drawn in the corner of the page, so it follows the live theme. */
export const ToastDemo = () => {
	const { toast } = useToast()

	return (
		<div className='flex flex-wrap gap-2'>
			<Button variant='secondary' size='sm' onClick={() => toast('Invoice paid', 'success')}>
				Show success
			</Button>
			<Button variant='secondary' size='sm' onClick={() => toast('Payment failed', 'error')}>
				Show error
			</Button>
			<Button variant='secondary' size='sm' onClick={() => toast('Refund started', 'info')}>
				Show info
			</Button>
		</div>
	)
}
