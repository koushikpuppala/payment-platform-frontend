import type { ClientErrorCode } from 'types/apiResult'

/** The state of an account form after its server action ran. It never holds a password or a token. */
export type AccountFormState = {
	/** True when the action worked: the form then shows its confirmation instead of the fields. */
	done?: boolean
	/** One message for the whole form. */
	error?: { code: ClientErrorCode; message: string }
	/** A message under each field the server refused. */
	fieldErrors?: Partial<
		Record<'email' | 'password' | 'confirmPassword' | 'currentPassword' | 'newPassword', string>
	>
}

export type TokenFormProps = {
	/** The token from the mailed link. Hidden in the form, never shown on the page. */
	token: string
}
