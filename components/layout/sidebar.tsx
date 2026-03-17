'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, BookOpen, CreditCard,
  Bell, Settings, GraduationCap, X, Shield
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Role } from '@prisma/client'

const navItems = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: ['DIRECTOR', 'ADMIN', 'ACCOUNTANT'] },
  { href: '/students', label: 'Élèves', icon: Users, roles: ['DIRECTOR', 'ADMIN', 'ACCOUNTANT'] },
  { href: '/classes', label: 'Classes', icon: BookOpen, roles: ['DIRECTOR', 'ADMIN', 'ACCOUNTANT'] },
  { href: '/payments', label: 'Paiements', icon: CreditCard, roles: ['DIRECTOR', 'ADMIN', 'ACCOUNTANT'] },
  { href: '/reminders', label: 'Rappels', icon: Bell, roles: ['DIRECTOR', 'ADMIN'] },
  { href: '/settings', label: 'Paramètres', icon: Settings, roles: ['DIRECTOR'] },
  { href: '/audit', label: "Journal d'activité", icon: Shield, roles: ['DIRECTOR'] },
]

interface SidebarProps {
  user: { name?: string | null; email?: string | null; role: Role; schoolName: string }
  isOpen: boolean
  onClose: () => void
}

function NavContent({ 
  filteredItems, 
  pathname, 
  onClose, 
  schoolName 
}: { 
  filteredItems: any[], 
  pathname: string, 
  onClose: () => void,
  schoolName: string
}) {
  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--sidebar-bg)' }}>
      {/* Gradient shimmer strip at top */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

      {/* Brand area */}
      <div className="px-6 py-8 relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-violet-700 shadow-lg shadow-primary/40 shrink-0">
            <GraduationCap className="h-5 w-5 text-white" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-white text-[17px] tracking-tight leading-none font-display">SchoolPay</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] mt-1.5 leading-none" style={{ color: 'var(--sidebar-text)' }}>
              {schoolName}
            </p>
          </div>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto mt-2">
        {filteredItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="group flex items-center gap-3 px-4 py-3 rounded-2xl text-[13.5px] font-semibold transition-all duration-200 relative overflow-hidden"
              style={isActive ? {
                background: 'var(--sidebar-active-bg)',
                border: '1px solid var(--sidebar-active-border)',
                color: 'var(--sidebar-text-active)',
              } : {
                color: 'var(--sidebar-text)',
                border: '1px solid transparent',
              }}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-primary shadow-[0_0_8px_rgba(91,76,246,0.8)]" />
              )}
              <Icon className={cn(
                'h-[18px] w-[18px] shrink-0 transition-all duration-200',
                isActive ? 'text-primary' : 'opacity-50 group-hover:opacity-80'
              )} strokeWidth={1.75} />
              <span className="truncate flex-1 font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-5 border-t mt-auto" style={{ borderColor: 'var(--sidebar-border)' }}>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-slow" />
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--sidebar-text)' }}>
            Système Actif
          </p>
        </div>
      </div>
    </div>
  )
}

export function Sidebar({ user, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const filteredItems = navItems.filter(item => item.roles.includes(user.role))

  return (
    <>
      {/* Desktop - Floating dark panel */}
      <div className="hidden lg:flex w-[264px] p-4 flex-col shrink-0">
        <div className="flex-1 rounded-[1.75rem] overflow-hidden shadow-card-dark" style={{ background: 'var(--sidebar-bg)', border: '1px solid var(--sidebar-border)' }}>
          <NavContent
            filteredItems={filteredItems}
            pathname={pathname}
            onClose={onClose}
            schoolName={user.schoolName}
          />
        </div>
      </div>

      {/* Mobile overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-md"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative w-[280px] flex flex-col shadow-2xl h-full transform transition-transform duration-300 overflow-hidden" style={{ background: 'var(--sidebar-bg)' }}>
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-10"
              aria-label="Fermer le menu"
            >
              <X className="h-4 w-4 text-white/70" />
            </button>
            <NavContent
              filteredItems={filteredItems}
              pathname={pathname}
              onClose={onClose}
              schoolName={user.schoolName}
            />
          </div>
        </div>
      )}
    </>
  )
}
