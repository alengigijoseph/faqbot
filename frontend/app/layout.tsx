import type { Metadata } from 'next'
import { Manrope, Sora } from 'next/font/google'

import './globals.css'

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-display',
})

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

export const metadata: Metadata = {
  title: 'FAQBot Studio',
  description: 'Upload documents, build a Gemini-powered knowledge base, and chat with grounded answers.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${sora.variable} ${manrope.variable} min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)] antialiased`}>
        {children}
      </body>
    </html>
  )
}
