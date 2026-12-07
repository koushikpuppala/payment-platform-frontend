import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { JOB_ID } from 'test/jobFixtures'
import { clearJobDraft, loadJobDraft, saveJobDraft } from './jobDraft'

const DRAFT = {
	clientSubmissionId: '0192f4b8-2a31-7c4e-8d55-6f1f1b0a7c10',
	baseVersion: 2,
	completedOnDeviceAt: '2026-12-09T08:00:00.000Z',
	devices: [{ sku: 'ONT-1', serialNumber: 'SN-1' }],
	materials: [],
	notes: 'x',
}

beforeEach(() => window.localStorage.clear())
afterEach(() => vi.restoreAllMocks())

it('keeps a completion until it is cleared, one per job', () => {
	expect(loadJobDraft(JOB_ID)).toBeNull()
	saveJobDraft(JOB_ID, DRAFT)
	expect(loadJobDraft(JOB_ID)).toEqual(DRAFT)
	expect(loadJobDraft('other')).toBeNull()
	clearJobDraft(JOB_ID)
	expect(loadJobDraft(JOB_ID)).toBeNull()
})

it('reads a damaged or foreign value as no draft', () => {
	window.localStorage.setItem(`pp:job-draft:${JOB_ID}`, '{not json')
	expect(loadJobDraft(JOB_ID)).toBeNull()
	window.localStorage.setItem(
		`pp:job-draft:${JOB_ID}`,
		JSON.stringify({ ...DRAFT, clientSubmissionId: 'nope' }),
	)
	expect(loadJobDraft(JOB_ID)).toBeNull()
})

it('never throws when storage is blocked', () => {
	vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
		throw new Error('blocked')
	})
	vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
		throw new Error('blocked')
	})
	vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
		throw new Error('blocked')
	})

	expect(loadJobDraft(JOB_ID)).toBeNull()
	expect(() => saveJobDraft(JOB_ID, DRAFT)).not.toThrow()
	expect(() => clearJobDraft(JOB_ID)).not.toThrow()
})
