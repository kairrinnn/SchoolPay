import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { formatCurrency, formatMonth, STATUS_COLORS, STATUS_LABELS, MONTHS_FR } from '@/lib/utils'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

// Avatar color from initials
function avatarColor(initials: string) {
  const colors = [
    'bg-indigo-100 text-indigo-700',
    'bg-violet-100 text-violet-700',
    'bg-emerald-100 text-emerald-700',
    'bg-rose-100 text-rose-700',
    'bg-amber-100 text-amber-700',
    'bg-cyan-100 text-cyan-700',
  ]
  const idx = (initials.charCodeAt(0) || 0) % colors.length
  return colors[idx]
}

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: { month?: string; year?: string; status?: string }
}) {
  const session = await auth()
  const schoolId = (session?.user as any)?.schoolId

  const now = new Date()
  const month = parseInt(searchParams.month || String(now.getMonth() + 1))
  const year = parseInt(searchParams.year || String(now.getFullYear()))

  const where: any = { schoolId, month, year }
  if (searchParams.status && searchParams.status !== 'all') {
    where.status = searchParams.status.toUpperCase()
  }

  const payments = await prisma.payment.findMany({
    where,
    include: {
      student: {
        include: { class: { select: { name: true } } },
      },
    },
    orderBy: [{ status: 'asc' }, { student: { lastName: 'asc' } }],
  })

  const allPayments = await prisma.payment.findMany({
    where: { schoolId, month, year },
  })

  const stats = {
    total: allPayments.length,
    paid: allPayments.filter(p => p.status === 'PAID').length,
    pending: allPayments.filter(p => p.status === 'PENDING').length,
    late: allPayments.filter(p => p.status === 'LATE').length,
    totalAmount: allPayments.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0),
  }

  const schoolYearMonths = [
    { month: 9, year: year - (month >= 9 ? 0 : 1) },
    { month: 10, year: year - (month >= 9 ? 0 : 1) },
    { month: 11, year: year - (month >= 9 ? 0 : 1) },
    { month: 12, year: year - (month >= 9 ? 0 : 1) },
    { month: 1, year: month >= 9 ? year + 1 : year },
    { month: 2, year: month >= 9 ? year + 1 : year },
    { month: 3, year: month >= 9 ? year + 1 : year },
    { month: 4, year: month >= 9 ? year + 1 : year },
    { month: 5, year: month >= 9 ? year + 1 : year },
    { month: 6, year: month >= 9 ? year + 1 : year },
  ]

  const activeStatus = searchParams.status || 'all'

  const filterTabs = [
    { key: 'all', label: 'Tous', count: stats.total },
    { key: 'paid', label: 'Payés', count: stats.paid },
    { key: 'pending', label: 'En attente', count: stats.pending },
    { key: 'late', label: 'En retard', count: stats.late },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-baseline gap-3">
        <h1 className="text-[22px] font-semibold text-slate-900 tracking-tight">Paiements</h1>
        <span className="text-[13px] text-slate-400">{formatMonth(month, year)}</span>
      </div>

      {/* Month selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {schoolYearMonths.map((m) => {
          const isActive = m.month === month && m.year === year
          return (
            <Link
              key={`${m.month}-${m.year}`}
              href={`/payments?month=${m.month}&year=${m.year}`}
              className={cn(
                'shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors',
                isActive
                  ? 'bg-primary text-white'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
              )}
            >
              {MONTHS_FR[m.month]}
            </Link>
          )
        })}
      </div>

      {/* Stats strip */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-100">
          {[
            { label: 'Total', value: stats.total, color: 'text-slate-900' },
            { label: 'Payés', value: stats.paid, color: 'text-emerald-600' },
            { label: 'En attente', value: stats.pending, color: 'text-amber-600' },
            { label: 'En retard', value: stats.late, color: 'text-red-500' },
          ].map(s => (
            <div key={s.label} className="px-5 py-4">
              <p className={cn('text-[28px] font-bold leading-none', s.color)}>{s.value}</p>
              <p className="text-[11px] text-slate-400 mt-1.5 uppercase tracking-wide font-medium">{s.label}</p>
            </div>
          ))}
        </div>
        {stats.paid > 0 && (
          <div className="px-5 py-2.5 border-t border-slate-100 bg-emerald-50/50">
            <p className="text-[12px] text-emerald-700 font-medium">
              Total reçu ce mois : <span className="font-semibold">{formatCurrency(stats.totalAmount)}</span>
            </p>
          </div>
        )}
      </div>

      {/* Table with filter tabs */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
        {/* Filter tabs */}
        <div className="flex items-center gap-0.5 px-4 pt-3 pb-0 border-b border-slate-100">
          {filterTabs.map(tab => (
            <Link
              key={tab.key}
              href={`/payments?month=${month}&year=${year}&status=${tab.key}`}
              className={cn(
                'px-3 py-2 text-[12px] font-medium border-b-2 -mb-px transition-colors',
                activeStatus === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              )}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={cn(
                  'ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold',
                  activeStatus === tab.key ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-500'
                )}>
                  {tab.count}
                </span>
              )}
            </Link>
          ))}
        </div>

        {payments.length === 0 ? (
          <div className="text-center py-14">
            <p className="text-[13px] text-slate-400">Aucun paiement pour ce mois</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-3">Élève</th>
                  <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Classe</th>
                  <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-3">Montant</th>
                  <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-3">Statut</th>
                  <th className="px-4 py-3 w-8"></th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment, i) => {
                  const initials = `${payment.student.firstName[0]}${payment.student.lastName[0]}`
                  return (
                    <tr key={payment.id} className={cn(
                      'border-b border-slate-100/80 last:border-0 hover:bg-slate-50/70 transition-colors',
                      i % 2 !== 0 ? 'bg-slate-50/30' : ''
                    )}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0', avatarColor(initials))}>
                            {initials}
                          </div>
                          <div>
                            <p className="text-[13px] font-medium text-slate-800">
                              {payment.student.firstName} {payment.student.lastName}
                            </p>
                            <p className="text-[11px] text-slate-400 md:hidden">{payment.student.class.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-[13px] text-slate-500">{payment.student.class.name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[13px] font-semibold text-slate-800">{formatCurrency(payment.amount)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('px-2.5 py-0.5 rounded-full text-[11px] font-medium', STATUS_COLORS[payment.status])}>
                          {STATUS_LABELS[payment.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/students/${payment.student.id}`} className="text-slate-300 hover:text-primary transition-colors">
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {payments.length > 0 && (
          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/40">
            <p className="text-[11px] text-slate-400">{payments.length} paiement{payments.length > 1 ? 's' : ''}</p>
          </div>
        )}
      </div>
    </div>
  )
}
