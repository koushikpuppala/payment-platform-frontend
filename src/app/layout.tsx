import type { Metadata } from 'next'
import { ToastProvider } from 'contexts/ToastContext'
import 'styles/globals.css'

export const metadata: Metadata = {
	title: 'Payment Platform',
	description: 'Pay invoices through Stripe, Razorpay or Cashfree.',
}

const RootLayout = ({ children }: LayoutProps<'/'>) => (
	<html lang='en' className='h-full antialiased'>
		<body className='flex min-h-full flex-col'>
			<ToastProvider>{children}</ToastProvider>
		</body>
	</html>
)

export default RootLayout
