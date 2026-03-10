import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Rômulo CS2 - Aulas Particulares',
  description: 'Agende sua aula particular de CS2 com Rômulo. Coach profissional.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
