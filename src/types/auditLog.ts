import type { components, paths } from 'types/openapi.generated'

/** One audit log entry, as the backend shows it. */
export type AuditLog = components['schemas']['AuditLog']

/** The filters, paging and sort of `GET /api/v1/audit-logs`. All optional. */
export type AuditLogQuery = NonNullable<paths['/api/v1/audit-logs']['get']['parameters']['query']>
