import "./globals.css"
import { cn } from "@/lib/utils"
import { schibstedGrotesk } from "@/fonts"
import { Analytics } from "@vercel/analytics/react"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sameer Poswal",
  description: "Portfolio of Sameer Poswal",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn("min-h-screen bg-zinc-900", schibstedGrotesk.className)}>
        <Analytics />
        {children}
      </body>
    </html>
  )
}
