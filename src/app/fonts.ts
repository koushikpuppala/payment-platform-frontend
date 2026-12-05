import localFont from 'next/font/local'

// A committed variable font, so a build without network works and the rupee sign renders in Inter.
// Kept out of the layout so tests can import layout pieces without `next/font/local` throwing.
export const inter = localFont({
	src: '../assets/fonts/InterVariable.woff2',
	variable: '--font-inter',
	display: 'swap',
	weight: '100 900',
})
