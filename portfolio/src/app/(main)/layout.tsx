import { BackgroundProvider } from "@/context/background-context"

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <BackgroundProvider>
      <div className="min-h-screen border-l border-r border-zinc-900 sm:border-zinc-700 max-w-2xl mx-auto">
        {children}
      </div>
    </BackgroundProvider>
  )
}
