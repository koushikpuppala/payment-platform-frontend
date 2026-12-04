import { HEALTH_READY_PATH } from 'constants/api'
import { apiFetch } from 'lib/apiClient'
import type { ApiResponse } from 'types/api'
import type { BackendHealth } from 'types/health'

/** Asks the backend if it is ready. Called from a server component, so it runs on the server only. */
export const getBackendHealth = (): Promise<ApiResponse<BackendHealth>> =>
	apiFetch<BackendHealth>(HEALTH_READY_PATH)
