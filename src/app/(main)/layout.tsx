import { Suspense } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { MobileNav } from '@/components/layout/MobileNav'

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-950">
      <Suspense fallback={
        <aside className="w-64 fixed left-0 top-0 h-screen border-r border-zinc-800/60 bg-zinc-950/95 hidden lg:flex" />
      }>
        <Sidebar />
      </Suspense>
      <main className="lg:ml-64 flex-1 min-h-screen pb-16 lg:pb-0">
        {children}
      </main>
      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>
    </div>
  )
}
