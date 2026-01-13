import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SYNC Red Bull Media Optimizer',
  description: 'Impact Attribution & Scenario Planning Platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
