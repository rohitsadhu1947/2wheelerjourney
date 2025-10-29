import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import { ThemeConfigProvider } from '@/components/theme-config-provider'
import { ThemeCustomizer } from '@/components/theme-customizer'
import { ThemeScript } from '@/components/theme-script'
import StoreProvider from '@/lib/store/StoreProvider'
import { AuthInitializer } from '@/components/auth-initializer'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'SureDrive - Modern Vehicle Insurance',
  description: 'Get instant quotes in minutes. Compare top insurers and customize your coverage with SureDrive.',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`} suppressHydrationWarning>
        <ThemeScript />
        <StoreProvider>
          <AuthInitializer>
            <ThemeConfigProvider>
              {children}
              <ThemeCustomizer />
              <Toaster richColors position="top-right" />
              <Analytics />
            </ThemeConfigProvider>
          </AuthInitializer>
        </StoreProvider>
      </body>
    </html>
  )
}
