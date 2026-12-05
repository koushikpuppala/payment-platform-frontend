import type { Metadata, Viewport } from 'next'
import { ThemeSync } from 'components/ui/ThemeSync'
import { APP_NAME } from 'constants/brand'
import { THEME_COLOR, themeInitScript } from 'constants/theme'
import { ToastProvider } from 'contexts/ToastContext'
import { classNames } from 'utils/classNames'
import { inter } from './fonts'
import 'styles/globals.css'

export const metadata: Metadata = {
	title: APP_NAME,
	description: 'Pay invoices through Stripe, Razorpay or Cashfree.',
}

// Static, so pages stay prerendered. It follows the device setting, not the in app choice.
export const viewport: Viewport = {
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: THEME_COLOR.light },
		{ media: '(prefers-color-scheme: dark)', color: THEME_COLOR.dark },
	],
}

// This layout reads no cookie, header or other request data: that would block prerendering under
// Cache Components. The saved choice lives in localStorage and the script in <head> applies it.
const RootLayout = ({ children }: LayoutProps<'/'>) => (
	<html
		lang='en'
		className={classNames(inter.variable, 'h-full antialiased')}
		suppressHydrationWarning>
		<head>
			{/* biome-ignore lint/security/noDangerouslySetInnerHtml: a constant script built from fixed values, never user input, that sets the colour mode before the first paint */}
			<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
		</head>
		<body className='flex min-h-full flex-col'>
			<ThemeSync />
			<ToastProvider>{children}</ToastProvider>
		</body>
	</html>
)

export default RootLayout
