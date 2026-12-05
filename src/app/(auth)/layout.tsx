import { AuthShell } from 'components/shells/AuthShell'
import type { RootLayoutProps } from 'types/components'

const AuthLayout = ({ children }: RootLayoutProps) => <AuthShell>{children}</AuthShell>

export default AuthLayout
