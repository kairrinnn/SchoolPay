import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, UserPlus } from 'lucide-react'
import { formatCurrency, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default async function ClassDetailPage({ params }: { params: { id: string } }) {
  const session = await auth()
  const schoolId = (session?.user as any)?.schoolId
  const role = (session?.user as any)?.role

  const cls = await prisma.class.findFirst({
    where: { id: params.id, schoolId },
    include: {
      students: {
        include: {
          payments: {
            where: {
              month: new Date().getMonth() + 1,
              year: new Date().getFullYear(),
            },
            select: { status: true, amount: true },
          },
        },
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
      },
    },
  })

  if (!cls) notFound()

  const canWrite = role === 'DIRECTOR' || role === 'ADMIN'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/classes">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{cls.name}</h1>
          <p className="text-sm text-gray-500">{cls.students.length} élève(s)</p>
        </div>
        {canWrite && (
          <Link href={`/students/new?classId=${cls.id}`}>
            <Button>
              <UserPlus className="h-4 w-4" />
              Ajouter un élève
            </Button>
          </Link>
        )}
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        {cls.students.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Aucun élève dans cette classe</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Élève</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Frais mensuels</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Statut ce mois</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {cls.students.map((student) => {
                const payment = student.payments[0]
                return (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/students/${student.id}`} className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-semibold text-blue-700">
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
                      <span className="text-sm text-gray-600">{formatCurrency(student.monthlyFee)}</span>
                    </td>
                    <td className="px-4 py-3">
                      {payment ? (
                        <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium', STATUS_COLORS[payment.status])}>
                          {STATUS_LABELS[payment.status]}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                          Non défini
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
