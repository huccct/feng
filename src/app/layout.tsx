import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '峰门弟子录 · 亡命天涯第一门派',
  description: '拜入峰门，领取你的江湖花名',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-dvh paper-bg text-[var(--ink)]">
        {children}
      </body>
    </html>
  )
}
