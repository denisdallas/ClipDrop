import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import { ThemeProvider } from '@/components/clipdrop/ThemeProvider'
import './globals.css'

export const metadata: Metadata = {
  title: 'ClipDrop — Public Media Link Checker',
  description: 'Check whether the configured provider can retrieve media from a supported public link.',
  other: { '6a97888e-site-verification': '31bef5002eb8effe430d8067e969d27e' },
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: '#04100e',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const savedTheme = (await cookies()).get('clipdrop-theme')?.value
  const theme = savedTheme === 'light' ? 'light' : 'dark'

  return (
    <html lang="en" data-theme={theme}>
      <body className="antialiased">
        <ThemeProvider initialTheme={theme}>{children}</ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
