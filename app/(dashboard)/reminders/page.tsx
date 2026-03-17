import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Bell, Send } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { SendBulkReminderButton } from '@/components/forms/send-bulk-reminder-button'

export default async function RemindersPage() {
  const session = await auth()
  const role = (session?.user as any)?.role
  const schoolId = (session?.user as any)?.schoolId

  if (role === 'ACCOUNTANT') redirect('/dashboard')

  const [reminders, lateStudents] = await Promise.all([
    prisma.reminder.findMany({
      where: { schoolId },
      include: {
        student: { select: { firstName: true, lastName: true } },
        sentBy: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.student.findMany({
      where: {
        schoolId,
        payments: {
          some: {
            status: { in: ['LATE', 'PENDING'] },
            month: new Date().getMonth() + 1,
            year: new Date().getFullYear(),
          },
        },
      },
      select: { id: true, firstName: true, lastName: true, parentName: true, parentPhone: true },
    }),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rappels</h1>
          <p className="text-sm text-gray-500 mt-1">{lateStudents.length} élève(s) avec paiements en attente ce mois</p>
        </div>
        {lateStudents.length > 0 && (
          <SendBulkReminderButton students={lateStudents} />
        )}
      </div>

      {/* Late students */}
      {lateStudents.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Paiements en retard ce mois</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lateStudents.map(student => (
                <div key={student.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium">{student.firstName} {student.lastName}</p>
                    <p className="text-xs text-gray-500">{student.parentName} · {student.parentPhone}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reminders history */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Historique des rappels</h2>
        {reminders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border">
            <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Aucun rappel envoyé</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reminders.map(reminder => (
              <div key={reminder.id} className="bg-white rounded-xl border p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0 mt-0.5">
                      <Bell className="h-4 w-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {reminder.student.firstName} {reminder.student.lastName}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{reminder.message}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-400">{formatDate(reminder.createdAt)}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Par {reminder.sentBy.name}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
