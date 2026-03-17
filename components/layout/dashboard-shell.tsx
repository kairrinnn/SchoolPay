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
      {/* Background decorations for a more premium look */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -mr-64 -mt-64" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -ml-64 -mb-64" />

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
