import { SHELL_NAMES } from 'constants/navigation'
import type { ShellName } from 'types/navigation'

export const isShellName = (value: string): value is ShellName =>
	(SHELL_NAMES as readonly string[]).includes(value)
