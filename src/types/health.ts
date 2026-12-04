/**
 * What `GET /api/health/ready` returns in `result`: one flag per service the backend depends on. The backend
 * answers 503 with an error message instead when one of them is down, so `status` is always 'ok' here.
 */
export type BackendHealth = {
	status: 'ok'
	checks: { database: boolean; redis: boolean }
}
