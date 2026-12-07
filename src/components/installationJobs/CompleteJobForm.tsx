'use client'

import { completeJob } from 'actions/jobs/completeJob'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { TextField } from 'components/ui/TextField'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type {
	CompleteJobFormProps,
	DeviceRow,
	MaterialRow,
	JobActionState,
	JobDraft,
} from 'types/installationJob'
import { clearJobDraft, loadJobDraft, saveJobDraft } from 'utils/jobDraft'

/**
 * The engineer's completion of an assigned job, built for a bad connection:
 *
 * - The completion gets its id and the job version when it is first sent, and is kept in this browser until the server
 *   answers. A lost connection or a slow backend keeps it, and the page sends the same submission again when the device
 *   is back online (or when the engineer taps Send now). The backend answers a repeat with the first result, so it can
 *   never complete the job twice.
 * - If the office changed the job meanwhile, the work is not lost: the backend keeps it for an office decision and this
 *   form says so.
 * - Photo and signature upload is not built yet, so no evidence is sent.
 */
export const CompleteJobForm = ({ job }: CompleteJobFormProps) => {
	const router = useRouter()
	const rowCount = useRef(1)
	// Rows get a key of their own, so removing one never moves what was typed into another.
	const nextKey = useCallback(() => rowCount.current++, [])
	const [devices, setDevices] = useState<DeviceRow[]>([{ key: 0, sku: '', serialNumber: '' }])
	const [materials, setMaterials] = useState<MaterialRow[]>([])
	const [notes, setNotes] = useState('')
	const [state, setState] = useState<JobActionState>({})
	const [busy, setBusy] = useState(false)
	const pending = useRef<JobDraft | null>(null)

	const send = async (draft: JobDraft) => {
		setBusy(true)
		pending.current = draft
		saveJobDraft(job.id, draft)

		let outcome: JobActionState

		try {
			outcome = await completeJob({ jobId: job.id, ...draft })
		} catch {
			// The request never reached this site (the device is offline): nothing was decided.
			outcome = {
				retry: {
					message:
						'You are offline. Your work is saved on this device and will be sent when you are back online.',
				},
			}
		}

		if (!outcome.retry) {
			pending.current = null
			clearJobDraft(job.id)
		}

		setState(outcome)
		setBusy(false)

		if (outcome.done || outcome.held) router.refresh()
	}

	// A completion saved by an earlier visit that was never answered: show it and offer to send it.
	useEffect(() => {
		const saved = loadJobDraft(job.id)

		if (!saved) return

		pending.current = saved
		setDevices(
			saved.devices.length > 0
				? saved.devices.map(device => ({ ...device, key: nextKey() }))
				: [{ key: nextKey(), sku: '', serialNumber: '' }],
		)
		setMaterials(saved.materials.map(item => ({ ...item, key: nextKey() })))
		setNotes(saved.notes)
		setState({
			retry: { message: 'A completion saved on this device has not been sent yet.' },
		})
	}, [job.id, nextKey])

	// Send the saved completion again as soon as the device is back online.
	useEffect(() => {
		const resend = () => {
			if (pending.current && !busy) void send(pending.current)
		}

		window.addEventListener('online', resend)

		return () => window.removeEventListener('online', resend)
	})

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		if (busy) return

		// One draft per completion: the id and version are fixed the first time, so every retry is the same submission.
		const draft: JobDraft = pending.current ?? {
			clientSubmissionId: crypto.randomUUID(),
			baseVersion: job.version,
			completedOnDeviceAt: new Date().toISOString(),
			devices: [],
			materials: [],
			notes: '',
		}

		void send({
			...draft,
			devices: devices
				.filter(device => device.sku.trim() || device.serialNumber.trim())
				.map(({ sku, serialNumber }) => ({ sku, serialNumber })),
			materials: materials
				.filter(item => item.sku.trim())
				.map(({ sku, quantity }) => ({ sku, quantity })),
			notes,
		})
	}

	if (state.done) return <Alert tone='success' title='The job was completed. Thank you.' />

	if (state.held)
		return (
			<Alert tone='warning' title='Your work was saved, but the job needs an office decision'>
				{state.held.message} The office will review what you entered. You do not need to send it
				again.
			</Alert>
		)

	return (
		<form onSubmit={submit} aria-label='Complete this job' className='flex flex-col gap-4'>
			<h2 className='text-lg font-semibold tracking-tight'>Complete this job</h2>
			{state.retry ? (
				<Alert tone='warning' title='Not sent yet'>
					{state.retry.message}
					<div className='mt-2'>
						<Button
							type='button'
							variant='secondary'
							size='sm'
							disabled={busy || !pending.current}
							onClick={() => pending.current && void send(pending.current)}>
							Send now
						</Button>
					</div>
				</Alert>
			) : null}
			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}

			<fieldset className='flex flex-col gap-3'>
				<legend className='text-sm font-medium'>Devices installed</legend>
				{devices.map((device, index) => (
					<div
						key={device.key}
						className='grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]'>
						<TextField
							label={`Device ${index + 1} code`}
							name={`devices.${index}.sku`}
							value={device.sku}
							onChange={sku =>
								setDevices(rows =>
									rows.map(row => (row.key === device.key ? { ...row, sku } : row)),
								)
							}
							autoComplete='off'
						/>
						<TextField
							label={`Device ${index + 1} serial number`}
							name={`devices.${index}.serialNumber`}
							value={device.serialNumber}
							onChange={serialNumber =>
								setDevices(rows =>
									rows.map(row => (row.key === device.key ? { ...row, serialNumber } : row)),
								)
							}
							autoComplete='off'
						/>
						<Button
							type='button'
							variant='ghost'
							size='sm'
							onClick={() => setDevices(rows => rows.filter(row => row.key !== device.key))}>
							Remove device {index + 1}
						</Button>
					</div>
				))}
				{state.fieldErrors?.devices ? (
					<p role='alert' className='text-sm text-danger'>
						{state.fieldErrors.devices}
					</p>
				) : null}
				<div>
					<Button
						type='button'
						variant='secondary'
						size='sm'
						onClick={() =>
							setDevices(rows => [...rows, { key: nextKey(), sku: '', serialNumber: '' }])
						}>
						Add a device
					</Button>
				</div>
			</fieldset>

			<fieldset className='flex flex-col gap-3'>
				<legend className='text-sm font-medium'>Materials used</legend>
				{materials.map((item, index) => (
					<div
						key={item.key}
						className='grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_8rem_auto]'>
						<TextField
							label={`Material ${index + 1} code`}
							name={`materials.${index}.sku`}
							value={item.sku}
							onChange={sku =>
								setMaterials(rows =>
									rows.map(row => (row.key === item.key ? { ...row, sku } : row)),
								)
							}
							autoComplete='off'
						/>
						<TextField
							label={`Material ${index + 1} quantity`}
							name={`materials.${index}.quantity`}
							value={item.quantity}
							onChange={quantity =>
								setMaterials(rows =>
									rows.map(row => (row.key === item.key ? { ...row, quantity } : row)),
								)
							}
							inputMode='numeric'
							autoComplete='off'
						/>
						<Button
							type='button'
							variant='ghost'
							size='sm'
							onClick={() => setMaterials(rows => rows.filter(row => row.key !== item.key))}>
							Remove material {index + 1}
						</Button>
					</div>
				))}
				{state.fieldErrors?.materials ? (
					<p role='alert' className='text-sm text-danger'>
						{state.fieldErrors.materials}
					</p>
				) : null}
				<div>
					<Button
						type='button'
						variant='secondary'
						size='sm'
						onClick={() =>
							setMaterials(rows => [...rows, { key: nextKey(), sku: '', quantity: '1' }])
						}>
						Add a material
					</Button>
				</div>
			</fieldset>

			<TextField
				label='Notes'
				name='notes'
				value={notes}
				onChange={setNotes}
				multiline
				error={state.fieldErrors?.notes}
			/>
			<p className='text-sm text-muted-foreground'>
				Photo and signature upload is not available yet, so none is sent with this completion.
			</p>
			<div>
				<Button type='submit' disabled={busy} aria-busy={busy}>
					{busy ? (
						<>
							<Spinner decorative /> Sending
						</>
					) : (
						'Mark as completed'
					)}
				</Button>
			</div>
		</form>
	)
}
