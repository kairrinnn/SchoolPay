'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, UserPlus, CreditCard, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuickActionsProps {
  role: string
}

export function QuickActions({ role }: QuickActionsProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const canWrite = role !== 'ACCOUNTANT'

  const actions = [
    ...(canWrite ? [{
      label: 'Ajouter un élève',
      icon: UserPlus,
      color: 'bg-indigo-500 hover:bg-indigo-600',
      onClick: () => { router.push('/students/new'); setOpen(false) },
    }] : []),
    {
      label: 'Enregistrer un paiement',
      icon: CreditCard,
      color: 'bg-emerald-500 hover:bg-emerald-600',
      onClick: () => { router.push('/students'); setOpen(false) },
    },
    ...(canWrite ? [{
      label: 'Envoyer des rappels',
      icon: Bell,
      color: 'bg-amber-500 hover:bg-amber-600',
      onClick: () => { router.push('/reminders'); setOpen(false) },
    }] : []),
  ]

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2.5">
      {open && (
        <div className="flex flex-col items-end gap-2 mb-1">
          {actions.map((action, i) => {
            const Icon = action.icon
            return (
              <button
                key={action.label}
                onClick={action.onClick}
                style={{ animationDelay: `${i * 40}ms` }}
                className={cn(
                  'flex items-center gap-2.5 px-4 py-2 rounded-full text-white text-[13px] font-medium shadow-lg transition-all duration-150',
                  action.color
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {action.label}
              </button>
            )
          })}
        </div>
      )}

      <button
        onClick={() => setOpen(prev => !prev)}
        className={cn(
          'w-12 h-12 rounded-full text-white shadow-lg flex items-center justify-center transition-all duration-200',
          open
            ? 'bg-slate-700 hover:bg-slate-800 rotate-45'
            : 'bg-primary hover:bg-primary/90 shadow-primary/30'
        )}
        aria-label="Actions rapides"
      >
        {open ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
      </button>
    </div>
  )
}
