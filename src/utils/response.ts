import type { ApiResponse } from 'types/api'

export const successResponse = <T>(
	result?: T,
	message = 'Operation successful.',
): ApiResponse<T> => (result === undefined ? { message } : { message, result })

export const errorResponse = <T = undefined>(
	message = 'An error occurred.',
	result?: T,
): ApiResponse<T> =>
	result === undefined ? { message, error: true } : { message, error: true, result }
