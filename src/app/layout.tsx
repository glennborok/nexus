import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Nexus — AI-Native Tech Network',
  description: 'Real-time deal intelligence, investor profiles, talent discovery, and company insights for the modern tech ecosystem.',
  openGraph: {
    title: 'Nexus',
    description: 'The AI-native LinkedIn for tech.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  )
}
