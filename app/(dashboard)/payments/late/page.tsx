import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { formatCurrency, formatMonth, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import { ReminderButton } from '@/components/forms/reminder-button'
import { ExportButton } from '@/components/forms/export-button'

export default async function LatePaymentsPage() {
  const session = await auth()
  const schoolId = (session?.user as any)?.schoolId
  const role = (session?.user as any)?.role
  const userId = (session?.user as any)?.id

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  const students = await prisma.student.findMany({
    where: {
      schoolId,
      status: 'ACTIVE',
      payments: {
        some: {
          month: currentMonth,
          year: currentYear,
          status: { in: ['LATE', 'PENDING'] },
        },
      },
    },
    include: {
      class: { select: { name: true } },
      payments: {
        where: { month: currentMonth, year: currentYear },
        select: { status: true, amount: true, id: true },
      },
    },
    orderBy: [{ class: { name: 'asc' } }, { lastName: 'asc' }],
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/payments">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paiements en retard</h1>
          <p className="text-sm text-gray-500 mt-1">
            {formatMonth(currentMonth, currentYear)} · {students.length} élève(s) concerné(s)
          </p>
        </div>
        <ExportButton href={`/api/exports/payments?month=${currentMonth}&year=${currentYear}`} label="Exporter Excel" />
      </div>

      {students.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="h-8 w-8 text-green-500" />
          </div>
          <p className="text-gray-700 font-medium">Aucun retard ce mois</p>
          <p className="text-sm text-gray-400 mt-1">Tous les paiements sont à jour</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Élève</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Classe</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Montant dû</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 hidden sm:table-cell">Téléphone parent</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Statut</th>
                  {role !== 'ACCOUNTANT' && (
                    <th className="px-4 py-3"></th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {students.map((student) => {
                  const payment = student.payments[0]
                  return (
                    <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/students/${student.id}`} className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-xs font-semibold text-red-700 shrink-0">
                            {student.firstName[0]}{student.lastName[0]}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 hover:text-primary">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="text-xs text-gray-500">{student.parentName}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-sm text-gray-600">{student.class.name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-semibold text-red-600">
                          {payment ? formatCurrency(payment.amount) : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <a href={`tel:${student.parentPhone}`} className="text-sm text-blue-600 hover:underline">
                          {student.parentPhone}
                        </a>
                      </td>
                      <td className="px-4 py-3">
                        {payment && (
                          <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium', STATUS_COLORS[payment.status])}>
                            {STATUS_LABELS[payment.status]}
                          </span>
                        )}
                      </td>
                      {role !== 'ACCOUNTANT' && (
                        <td className="px-4 py-3">
                          <ReminderButton
                            studentId={student.id}
                            schoolId={schoolId}
                            userId={userId}
                            studentName={`${student.firstName} ${student.lastName}`}
                            parentName={student.parentName}
                            parentPhone={student.parentPhone}
                          />
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
