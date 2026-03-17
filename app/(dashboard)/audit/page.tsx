import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate, AUDIT_ACTION_LABELS } from '@/lib/utils'
import { Shield } from 'lucide-react'

export default async function AuditPage() {
  const session = await auth()
  const role = (session?.user as any)?.role
  const schoolId = (session?.user as any)?.schoolId

  if (role !== 'DIRECTOR') redirect('/dashboard')

  const logs = await prisma.auditLog.findMany({
    where: { schoolId },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Journal d'activité</h1>
        <p className="text-sm text-gray-500 mt-1">{logs.length} entrée(s) récentes</p>
      </div>

      {logs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border">
          <Shield className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Aucune activité enregistrée</p>
        </div>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              Transactions et modifications
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {logs.map((log) => (
                <div key={log.id} className="flex items-start justify-between px-6 py-3 hover:bg-gray-50">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-400 mt-2 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {AUDIT_ACTION_LABELS[log.action] || log.action}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Par <span className="font-medium">{log.user.name}</span>
                        {log.details && typeof log.details === 'object' && (log.details as any).note && (
                          <span> · {(log.details as any).note}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 shrink-0 ml-4">{formatDate(log.createdAt)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
