'use client'
import { useState } from 'react'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { QuickActions } from '@/components/forms/quick-actions'
import { Role } from '@prisma/client'

interface User {
  id: string
  name?: string | null
  email?: string | null
  role: Role
  schoolId: string
  schoolName: string
}

export function DashboardShell({ user, children }: { user: User; children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      {/* Aurora blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-20 h-[640px] w-[640px] rounded-full bg-violet-500/[0.06] blur-[120px]" />
        <div className="absolute -bottom-40 -right-20 h-[520px] w-[520px] rounded-full bg-cyan-400/[0.05] blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full bg-violet-600/[0.04] blur-[80px]" />
      </div>

      <div data-sidebar className="print:hidden h-full"><Sidebar user={user} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} /></div>
      <div className="flex flex-col flex-1 overflow-hidden relative">
        <div data-header className="print:hidden"><Header user={user} onMenuClick={() => setSidebarOpen(true)} /></div>
        <main data-main-content className="flex-1 overflow-y-auto px-6 pb-12 md:px-10 print:overflow-visible print:p-0">
          <div className="max-w-[1400px] mx-auto">
            {children}
          </div>
        </main>
      </div>
      <div data-quick-actions className="print:hidden"><QuickActions role={user.role} /></div>
    </div>
  )
}
