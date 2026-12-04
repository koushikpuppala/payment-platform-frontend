// What the NestJS backend sends back. The backend's own copy lives in payment-platform-backend/src/types/api.ts.

export type PaginationMeta = {
	page: number
	limit: number
	total: number
	totalPages: number
}

export type ApiResponse<T = unknown> = {
	message: string
	error?: boolean
	result?: T
	count?: number
	pagination?: PaginationMeta
}
