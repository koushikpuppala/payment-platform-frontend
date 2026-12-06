import { FAILURE_TEXT } from 'constants/staffPayments'

/** A failure code in plain words. A code this table does not know shows as itself. */
export const failureText = (code: string): string => FAILURE_TEXT[code] ?? code
