import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft, Edit, Phone, User, BookOpen, CreditCard, Printer } from 'lucide-react'
import { formatCurrency, formatMonth, STATUS_COLORS, STATUS_LABELS, STUDENT_STATUS_LABELS, STUDENT_STATUS_COLORS, PAYMENT_METHOD_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { PaymentActions } from '@/components/forms/payment-actions'
import { ReminderButton } from '@/components/forms/reminder-button'
import { DeleteStudentButton } from '@/components/forms/delete-student-button'
import { ChangeStudentStatusDialog } from '@/components/forms/change-student-status-dialog'
import { EditPaymentDialog } from '@/components/forms/edit-payment-dialog'
import { DeletePaymentButton } from '@/components/forms/delete-payment-button'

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

export default async function StudentProfilePage({ params }: { params: { id: string } }) {
  const session = await auth()
  const schoolId = (session?.user as any)?.schoolId
  const role = (session?.user as any)?.role
  const userId = (session?.user as any)?.id

  const student = await prisma.student.findFirst({
    where: { id: params.id, schoolId },
    include: {
      class: true,
      payments: { orderBy: [{ year: 'desc' }, { month: 'desc' }] },
      reminders: {
        include: { sentBy: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
    },
  })

  if (!student) notFound()

  const canWrite = role === 'DIRECTOR' || role === 'ADMIN'
  const canDelete = role === 'DIRECTOR'

  const currentMonth = new Date().getMonth() + 1
  const currentYear = new Date().getFullYear()
  const currentPayment = student.payments.find(
    p => p.month === currentMonth && p.year === currentYear
  )

  const totalPaid = student.payments.reduce((sum, p) => sum + p.amount, 0)
  const studentFullName = `${student.firstName} ${student.lastName}`
  const initials = `${student.firstName[0]}${student.lastName[0]}`

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Back */}
      <Link href="/students">
        <Button variant="ghost" size="sm" className="text-slate-500 -ml-2">
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour
        </Button>
      </Link>

      {/* Profile header — dark gradient card */}
      <div className="rounded-[1.75rem] p-7 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0A0918 0%, #1A0F2E 100%)' }}>
        {/* Glow behind avatar */}
        <div className="absolute left-6 top-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-primary/20 blur-2xl" />
        {/* Decorative circle */}
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/[0.03]" />
        <div className="absolute -right-2 top-8 w-20 h-20 rounded-full bg-white/[0.03]" />
        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <div className="flex items-start justify-between gap-4 flex-wrap relative">
          <div className="flex items-center gap-4">
            <div className={cn('w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold shrink-0', avatarColor(initials))}>
              {initials}
            </div>
            <div>
              <h1 className="text-[20px] font-semibold text-white tracking-tight">{studentFullName}</h1>
              <p className="text-slate-400 text-[13px] mt-0.5">{student.class.name}</p>
              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium', STUDENT_STATUS_COLORS[student.status])}>
                  {STUDENT_STATUS_LABELS[student.status]}
                </span>
                {currentPayment && (
                  <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium', STATUS_COLORS[currentPayment.status])}>
                    {STATUS_LABELS[currentPayment.status]} — {formatMonth(currentMonth, currentYear)}
                  </span>
                )}
                {currentPayment?.status === 'PARTIAL' && (
                  <span className="text-[11px] text-amber-400 font-medium">
                    Solde : {formatCurrency(student.monthlyFee - currentPayment.amount)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {canWrite && (
              <>
                <Link href={`/students/${student.id}/edit`}>
                  <Button variant="outline" size="sm" className="border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white">
                    <Edit className="h-3.5 w-3.5" />
                    Modifier
                  </Button>
                </Link>
                <ChangeStudentStatusDialog
                  studentId={student.id}
                  currentStatus={student.status}
                  studentName={studentFullName}
                />
              </>
            )}
            {role !== 'ACCOUNTANT' && (
              <ReminderButton
                studentId={student.id}
                schoolId={schoolId}
                userId={userId}
                studentName={studentFullName}
                parentName={student.parentName}
                parentPhone={student.parentPhone}
              />
            )}
            {canDelete && (
              <DeleteStudentButton studentId={student.id} studentName={studentFullName} />
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Info Card */}
        <div className="glass-card rounded-[1.5rem] p-5">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-4">Informations</p>
          <div className="space-y-3.5">
            {[
              { icon: User, label: 'Parent', value: student.parentName },
              { icon: Phone, label: 'Téléphone', value: student.parentPhone },
              { icon: BookOpen, label: 'Classe', value: student.class.name },
              { icon: CreditCard, label: 'Frais mensuels', value: formatCurrency(student.monthlyFee) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <Icon className="h-3.5 w-3.5 text-slate-500" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">{label}</p>
                  <p className="text-[13px] font-medium text-slate-800">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payments Card */}
        <div className="glass-card rounded-[1.5rem] p-5 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Paiements</p>
            <PaymentActions student={student} />
          </div>

          {/* Payment summary strip */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="text-center p-3 rounded-lg bg-emerald-50 border border-emerald-100">
              <p className="text-[15px] font-bold text-emerald-700">{formatCurrency(totalPaid)}</p>
              <p className="text-[10px] text-emerald-600 mt-0.5">Total payé</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-slate-50 border border-slate-100">
              <p className="text-[15px] font-bold text-slate-700">{student.payments.filter(p => p.status === 'PAID').length}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Mois payés</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-red-50 border border-red-100">
              <p className="text-[15px] font-bold text-red-700">{student.payments.filter(p => p.status !== 'PAID').length}</p>
              <p className="text-[10px] text-red-600 mt-0.5">En attente</p>
            </div>
          </div>

          {student.payments.length === 0 ? (
            <p className="text-[13px] text-slate-400 text-center py-6">Aucun paiement enregistré</p>
          ) : (
            <div className="space-y-px max-h-64 overflow-y-auto rounded-lg border border-slate-100 overflow-hidden">
              {student.payments.map((payment, i) => (
                <div key={payment.id} className={cn(
                  'flex items-center justify-between py-2.5 px-3 hover:bg-slate-50 group transition-colors',
                  i % 2 !== 0 ? 'bg-slate-50/50' : 'bg-white'
                )}>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-slate-800">{formatMonth(payment.month, payment.year)}</p>
                    <p className="text-[11px] text-slate-400">
                      {PAYMENT_METHOD_LABELS[payment.paymentMethod] || payment.paymentMethod}
                      {payment.notes && ` · ${payment.notes}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[13px] font-semibold text-slate-800">{formatCurrency(payment.amount)}</span>
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-medium', STATUS_COLORS[payment.status])}>
                      {STATUS_LABELS[payment.status]}
                    </span>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/payments/${payment.id}/receipt`} target="_blank">
                        <Button variant="ghost" size="icon" className="h-6 w-6" title="Imprimer le reçu">
                          <Printer className="h-3 w-3" />
                        </Button>
                      </Link>
                      <EditPaymentDialog payment={{
                        id: payment.id,
                        amount: payment.amount,
                        month: payment.month,
                        year: payment.year,
                        paymentMethod: payment.paymentMethod,
                        status: payment.status,
                        notes: payment.notes,
                      }} />
                      {canWrite && (
                        <DeletePaymentButton
                          paymentId={payment.id}
                          label={formatMonth(payment.month, payment.year)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reminders */}
      {student.reminders.length > 0 && (
        <div className="glass-card rounded-[1.5rem] p-5">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-4">Historique des rappels</p>
          <div className="space-y-3">
            {student.reminders.map((reminder) => (
              <div key={reminder.id} className="border-l-2 border-amber-300 pl-3">
                <p className="text-[13px] text-slate-700">{reminder.message}</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {reminder.sentBy.name} · {new Date(reminder.createdAt).toLocaleDateString('fr-MA')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
