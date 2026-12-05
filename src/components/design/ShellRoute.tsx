import { notFound } from 'next/navigation'
import { ShellFixture } from 'components/design/ShellFixture'
import type { ShellRouteProps } from 'types/components'
import { isShellName } from 'utils/isShellName'

/** Reads the `shell` param and draws that shell, or calls `notFound()` for any other value. */
export const ShellRoute = async ({ params }: ShellRouteProps) => {
	const { shell } = await params

	if (!isShellName(shell)) notFound()

	return <ShellFixture shell={shell} />
}
