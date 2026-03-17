'use client'
import { signOut } from 'next-auth/react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LogOut, Menu, ChevronDown } from 'lucide-react'
import { Role } from '@prisma/client'
import { ROLE_LABELS } from '@/lib/utils'

interface HeaderProps {
  user: { name?: string | null; email?: string | null; role: Role; schoolName: string }
  onMenuClick: () => void
}

export function Header({ user, onMenuClick }: HeaderProps) {
  const initials = user.name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U'

  return (
    <header className="bg-background/80 backdrop-blur-xl border-b border-white lg:border-transparent px-6 md:px-10 h-[72px] flex items-center justify-between shrink-0 sticky top-0 z-30 transition-all duration-300">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-10 w-10 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-full transition-all"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex items-center gap-4">
        {/* Quick Search Placeholder or other info can go here */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 rounded-full pl-1.5 pr-4 py-1.5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/[0.08] shadow-sm hover:shadow-md transition-all duration-200 outline-none group">
              <Avatar className="h-8 w-8 ring-2 ring-transparent group-hover:ring-primary/20 transition-all duration-200">
                <AvatarFallback className="bg-primary text-white text-[12px] font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="text-left hidden md:block">
                <p className="text-[13px] font-bold text-slate-900 dark:text-white leading-none">{user.name}</p>
                <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-wider">{ROLE_LABELS[user.role]}</p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden md:block transition-transform duration-200 group-hover:translate-y-0.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl shadow-2xl border-slate-200/60 dark:border-white/[0.08]">
            <DropdownMenuLabel className="font-normal p-3">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-bold leading-none text-slate-900 dark:text-white">{user.name}</p>
                <p className="text-xs font-medium leading-none text-slate-400 dark:text-slate-500 mt-1">{user.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-100 dark:bg-white/[0.06]" />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-red-600 focus:text-red-600 cursor-pointer p-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 font-bold"
            >
              <LogOut className="mr-3 h-4.5 w-4.5" />
              Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
