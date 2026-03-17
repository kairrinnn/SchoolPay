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
    <div className="flex flex-col h-full bg-white dark:bg-slate-950">
      {/* Brand area */}
      <div className="px-6 py-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary shadow-lg shadow-primary/25 shrink-0">
            <GraduationCap className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-white text-[16px] tracking-tight leading-none font-display">SchoolPay</p>
            <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1.5 leading-none">{schoolName}</p>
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
              className={cn(
                'group flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold transition-all duration-200 border border-transparent',
                isActive
                  ? 'bg-primary/5 text-primary border-primary/10 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-white/[0.05]'
              )}
            >
              <Icon className={cn(
                'h-[18px] w-[18px] shrink-0 transition-all duration-200',
                isActive ? 'text-primary scale-110' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
              )} strokeWidth={1.5} />
              <span className="truncate flex-1 font-medium">{item.label}</span>
              {isActive && (
                <div className="relative flex items-center justify-center h-2 w-2">
                  <span className="absolute animate-ping h-full w-full rounded-full bg-primary/40 opacity-75" />
                  <span className="relative rounded-full h-1.5 w-1.5 bg-primary" />
                </div>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="px-6 py-6 border-t border-slate-100 dark:border-white/[0.06] mt-auto">
        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest text-center">SchoolPay v2.0</p>
      </div>
    </div>
  )
}

export function Sidebar({ user, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const filteredItems = navItems.filter(item => item.roles.includes(user.role))

  return (
    <>
      {/* Desktop - Floating style */}
      <div className="hidden lg:flex w-[260px] p-4 flex-col shrink-0">
        <div className="flex-1 rounded-[2rem] border border-slate-200/60 dark:border-white/[0.06] bg-white dark:bg-slate-950 shadow-xl shadow-slate-200/40 dark:shadow-none overflow-hidden">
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
          <div className="relative w-[280px] bg-white dark:bg-slate-950 flex flex-col shadow-2xl h-full transform transition-transform duration-300">
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors z-10"
              aria-label="Fermer le menu"
            >
              <X className="h-4 w-4 text-slate-500" />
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
