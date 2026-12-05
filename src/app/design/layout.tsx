import { notFound } from 'next/navigation'
import type { RootLayoutProps } from 'types/components'

// The gallery is for building and reviewing the design. It does not exist in a production build.
// `NODE_ENV` is fixed at build time, so a preview built for production hides it too.
const DesignLayout = ({ children }: RootLayoutProps) => {
	if (process.env.NODE_ENV === 'production') notFound()

	return children
}

export default DesignLayout
