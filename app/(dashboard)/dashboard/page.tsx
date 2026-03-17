import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Users, CheckCircle, AlertCircle, TrendingUp, DollarSign, Clock, BookOpen, ChevronDown } from 'lucide-react'
import { formatCurrency, formatDate, MONTHS_FR, formatMonth } from '@/lib/utils'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { RevenueChart } from '@/components/charts/revenue-chart'

async function getDashboardStats(schoolId: string) {
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  // Run queries sequentially to avoid hitting connection limits in Session Mode
  const totalStudents = await prisma.student.count({ where: { schoolId } })
  const totalClasses = await prisma.class.count({ where: { schoolId } })
  const payments = await prisma.payment.findMany({
    where: { schoolId, month: currentMonth, year: currentYear },
    include: { student: { select: { firstName: true, lastName: true } } },
  })
  const recentPayments = await prisma.payment.findMany({
    where: { schoolId, status: 'PAID' },
    include: { student: true },
    orderBy: { paidAt: 'desc' },
    take: 5,
  })
  const recentStudents = await prisma.student.findMany({
    where: { schoolId },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: { class: { select: { name: true } } },
  })
  const recentReminders = await prisma.reminder.findMany({
    where: { schoolId },
    orderBy: { createdAt: 'desc' },
    take: 3,
    include: { student: { select: { firstName: true, lastName: true } } },
  })

  const paidPayments = payments.filter(p => p.status === 'PAID')
  const latePayments = payments.filter(p => p.status === 'LATE')
  const pendingPayments = payments.filter(p => p.status === 'PENDING')

  const expectedRevenue = payments.reduce((sum, p) => sum + p.amount, 0)
  const receivedRevenue = paidPayments.reduce((sum, p) => sum + p.amount, 0)
  const remainingRevenue = expectedRevenue - receivedRevenue

  const activeStudents = await prisma.student.findMany({
    where: { schoolId },
    select: { monthlyFee: true },
  })
  const totalExpectedPerMonth = activeStudents.reduce((sum, s) => sum + s.monthlyFee, 0)

  const last6Months: { month: number; year: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - 1 - i, 1)
    last6Months.push({ month: d.getMonth() + 1, year: d.getFullYear() })
  }

  const historicalPayments = await prisma.payment.findMany({
    where: {
      schoolId,
      OR: last6Months.map(({ month, year }) => ({ month, year })),
    },
    select: { month: true, year: true, amount: true },
  })

  const chartData = last6Months.map(({ month, year }) => {
    const monthPayments = historicalPayments.filter(p => p.month === month && p.year === year)
    const recu = monthPayments.reduce((sum, p) => sum + p.amount, 0)
    return {
      label: MONTHS_FR[month].slice(0, 3),
      attendu: totalExpectedPerMonth,
      recu,
    }
  })

  return {
    totalStudents,
    totalClasses,
    studentsPaid: paidPayments.length,
    studentsLate: latePayments.length + pendingPayments.length,
    expectedRevenue,
    receivedRevenue,
    remainingRevenue,
    recentPayments,
    recentStudents,
    recentReminders,
    currentMonth,
    currentYear,
    chartData,
  }
}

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

export default async function DashboardPage() {
  const session = await auth()
  const schoolId = (session?.user as any)?.schoolId

  const stats = await getDashboardStats(schoolId)

  // Type A — Compteurs (blanc + bordure gauche colorée)
  const counterCards = [
    {
      title: 'Total Élèves',
      value: stats.totalStudents,
      icon: Users,
      accent: 'border-l-blue-500',
      iconColor: 'text-blue-500',
      href: '/students',
    },
    {
      title: 'Paiements reçus',
      value: stats.studentsPaid,
      subtitle: formatMonth(stats.currentMonth, stats.currentYear),
      icon: CheckCircle,
      accent: 'border-l-emerald-500',
      iconColor: 'text-emerald-500',
      href: '/payments',
    },
    {
      title: 'En retard / En attente',
      value: stats.studentsLate,
      subtitle: 'ce mois',
      icon: AlertCircle,
      accent: 'border-l-red-500',
      iconColor: 'text-red-500',
      href: '/payments/late',
    },
    {
      title: 'Classes',
      value: stats.totalClasses,
      icon: BookOpen,
      accent: 'border-l-violet-500',
      iconColor: 'text-violet-500',
      href: '/classes',
    },
  ]

  // Type B — Financier (fond sombre)
  const financialCards = [
    {
      title: 'Revenus attendus',
      value: formatCurrency(stats.expectedRevenue),
      subtitle: 'ce mois',
      icon: TrendingUp,
    },
    {
      title: 'Revenus reçus',
      value: formatCurrency(stats.receivedRevenue),
      subtitle: 'ce mois',
      icon: DollarSign,
    },
    {
      title: 'Restant à percevoir',
      value: formatCurrency(stats.remainingRevenue),
      subtitle: 'ce mois',
      icon: Clock,
    },
  ]

  return (
    <div className="space-y-10 pb-10">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-extrabold text-slate-900 tracking-tight font-display">Bienvenue, {session?.user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-[14px] font-medium text-slate-500 mt-1">Voici ce qui se passe dans votre établissement ce mois-ci.</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200/60 shadow-sm">
          <Clock className="h-4 w-4 text-primary" />
          <span className="text-[13px] font-bold text-slate-700 uppercase tracking-wider">{formatMonth(stats.currentMonth, stats.currentYear)}</span>
        </div>
      </div>

      {/* Counter Cards — Premium Floating Style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {counterCards.map((card) => {
          const Icon = card.icon
          const content = (
            <div className={cn(
              'group bg-white rounded-[2rem] border border-slate-200/50 shadow-lg shadow-slate-200/30 p-7 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5',
              card.href && 'cursor-pointer'
            )}>
              <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3', card.iconColor.replace('text', 'bg').replace('-500', '-50'))}>
                <Icon className={cn('h-6 w-6', card.iconColor)} strokeWidth={2.5} />
              </div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-1">{card.title}</p>
              <div className="flex items-baseline gap-2">
                <p className="text-[40px] font-extrabold text-slate-900 tracking-tighter leading-none">{card.value}</p>
                {card.subtitle && <p className="text-[12px] font-bold text-slate-400 group-hover:text-primary transition-colors">{card.subtitle}</p>}
              </div>
              
              {/* Subtle background decoration */}
              <div className={cn('absolute -bottom-6 -right-6 h-32 w-32 rounded-full opacity-[0.03] transition-all duration-500 group-hover:scale-150', card.iconColor.replace('text', 'bg'))} />
            </div>
          )
          return card.href ? (
            <Link key={card.title} href={card.href}>{content}</Link>
          ) : (
            <div key={card.title}>{content}</div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Chart Section */}
        <div className="xl:col-span-2 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-200/50 shadow-xl shadow-slate-200/30 overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-[18px] font-bold text-slate-900 font-display">Performance des Revenus</h3>
                <p className="text-[13px] font-medium text-slate-400">Analyse comparative des 6 derniers mois</p>
              </div>
              <TrendingUp className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="p-8 pt-4">
              <RevenueChart data={stats.chartData} />
            </div>
          </div>

          {/* Financial Cards — High Contrast Premium Look */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {financialCards.map((card, idx) => {
              const Icon = card.icon
              const isLast = idx === 2
              return (
                <div key={card.title} className={cn(
                  "rounded-[2rem] p-7 relative overflow-hidden transition-all duration-300 hover:scale-[1.02]",
                  isLast ? "bg-primary text-white shadow-xl shadow-primary/30" : "bg-slate-900 text-white shadow-xl shadow-slate-900/20"
                )}>
                  <p className={cn("text-[10px] font-bold uppercase tracking-[0.2em] mb-4 opacity-70", isLast ? "text-white" : "text-slate-400")}>{card.title}</p>
                  <p className="text-[28px] font-extrabold tracking-tight leading-none mb-2">{card.value}</p>
                  <div className="flex items-center gap-2">
                    <span className={cn("text-[11px] font-bold px-2 py-0.5 rounded-full", isLast ? "bg-white/20" : "bg-white/10")}>{card.subtitle}</span>
                  </div>
                  <Icon className={cn("absolute -bottom-4 -right-4 h-24 w-24 opacity-[0.08]", isLast ? "text-white" : "text-white")} />
                </div>
              )
            })}
          </div>
        </div>

        {/* Sidebar Activity Section */}
        <div className="space-y-8">
          {/* Recent Activity Card */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200/50 shadow-xl shadow-slate-200/30 overflow-hidden flex flex-col h-full">
            <div className="p-8 border-b border-slate-50">
              <h3 className="text-[18px] font-bold text-slate-900 font-display">Flux d'Activité</h3>
              <p className="text-[13px] font-medium text-slate-400 leading-tight">Suivi en temps réel des opérations</p>
            </div>
            
            <div className="p-8 space-y-8 flex-1 overflow-y-auto">
              {/* Recent Payments Section */}
              <section>
                <div className="flex items-center justify-between mb-5">
                   <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Paiements Récents</h4>
                   <Link href="/payments" className="text-[11px] font-bold text-primary hover:underline transition-all">Tout voir</Link>
                </div>
                
                {stats.recentPayments.length === 0 ? (
                  <div className="bg-slate-50/50 rounded-2xl p-6 text-center">
                    <p className="text-[13px] font-medium text-slate-400">Aucun paiement record</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stats.recentPayments.map((payment) => {
                      const initials = `${payment.student.firstName[0]}${payment.student.lastName[0]}`
                      return (
                        <div key={payment.id} className="group flex items-center justify-between bg-slate-50/40 p-3 rounded-2xl border border-transparent hover:bg-white hover:border-slate-100 hover:shadow-md transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold shadow-inner transform transition-transform group-hover:scale-95', avatarColor(initials))}>
                              {initials}
                            </div>
                            <div>
                              <p className="text-[14px] font-bold text-slate-900 leading-tight">
                                {payment.student.firstName} {payment.student.lastName}
                              </p>
                              <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-tight">
                                {payment.paidAt ? formatDate(payment.paidAt) : ''}
                              </p>
                            </div>
                          </div>
                          <span className="text-[14px] font-extrabold text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full">
                            +{formatCurrency(payment.amount).replace(' MAD', '')}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              {/* New Students Section */}
              {stats.recentStudents.length > 0 && (
                <section>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-5">Dernières Inscriptions</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {stats.recentStudents.map((student) => {
                      const initials = `${student.firstName[0]}${student.lastName[0]}`
                      return (
                        <Link key={student.id} href={`/students/${student.id}`} className="group flex items-center gap-3 p-3 rounded-2xl border border-transparent hover:bg-slate-50 hover:border-slate-100 transition-all duration-300 relative overflow-hidden">
                          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold shadow-inner', avatarColor(initials))}>
                            {initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[14px] font-bold text-slate-900 truncate">{student.firstName} {student.lastName}</p>
                            <p className="text-[11px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-md inline-block mt-1">{student.class.name}</p>
                          </div>
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 transform transition-transform">
                             <ChevronDown className="h-4 w-4 text-slate-300 rotate-[-90deg]" />
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </section>
              )}
            </div>

            <div className="p-8 bg-slate-50/50 mt-auto flex items-center justify-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Système Opérationnel</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
