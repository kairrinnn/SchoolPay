import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { BookOpen, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AddClassDialog } from '@/components/forms/add-class-dialog'
import { EditClassDialog } from '@/components/forms/edit-class-dialog'
import { DeleteClassButton } from '@/components/forms/delete-class-button'

export default async function ClassesPage() {
  const session = await auth()
  const schoolId = (session?.user as any)?.schoolId
  const role = (session?.user as any)?.role

  const classes = await prisma.class.findMany({
    where: { schoolId },
    include: {
      students: {
        where: { status: { notIn: ['GRADUATED', 'LEFT_SCHOOL'] } },
        include: {
          payments: {
            where: {
              month: new Date().getMonth() + 1,
              year: new Date().getFullYear(),
            },
            select: { status: true },
          },
        },
      },
    },
    orderBy: { name: 'asc' },
  })

  const canWrite = role === 'DIRECTOR' || role === 'ADMIN'
  const canDelete = role === 'DIRECTOR'

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[28px] font-extrabold text-slate-900 tracking-tight font-display">Classes</h1>
          <span className="text-[13px] text-slate-400">{classes.length} au total</span>
        </div>
        {canWrite && <AddClassDialog />}
      </div>

      {classes.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-[1.75rem]">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-slate-600 font-medium text-[14px]">Aucune classe créée</p>
          <p className="text-[13px] text-slate-400 mt-1">Commencez par créer vos classes</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => {
            const total = cls.students.length
            const paidCount = cls.students.filter(s =>
              s.payments.some(p => p.status === 'PAID')
            ).length
            const lateCount = cls.students.filter(s =>
              s.payments.some(p => p.status === 'LATE' || p.status === 'PENDING')
            ).length
            const paidPct = total > 0 ? Math.round((paidCount / total) * 100) : 0

            return (
              <div key={cls.id} className="glass-card glass-card-hover rounded-[1.75rem] p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-violet-700 flex items-center justify-center shrink-0 shadow-primary-glow/30">
                      <BookOpen className="h-4 w-4 text-white" />
                    </div>
                    <p className="text-[14px] font-semibold text-slate-800 truncate">{cls.name}</p>
                  </div>
                  <div className="flex items-center gap-1 text-[12px] text-slate-400 shrink-0">
                    <Users className="h-3.5 w-3.5" />
                    {total}
                  </div>
                </div>

                {/* Progress bar */}
                {total > 0 && (
                  <div className="mb-4">
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                      <span>Paiements ce mois</span>
                      <span className="font-medium text-slate-600">{paidPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-white/50 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          paidPct >= 80 ? 'bg-gradient-to-r from-emerald-400 to-emerald-600' :
                          paidPct >= 50 ? 'bg-gradient-to-r from-amber-400 to-orange-500' :
                          'bg-gradient-to-r from-red-400 to-red-600'
                        )}
                        style={{ width: `${paidPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="text-center p-2.5 rounded-lg bg-emerald-50 border border-emerald-100/80">
                    <p className="text-[18px] font-bold text-emerald-700 leading-none">{paidCount}</p>
                    <p className="text-[10px] text-emerald-600 mt-1">Payés</p>
                  </div>
                  <div className={cn(
                    'text-center p-2.5 rounded-lg border',
                    lateCount > 0 ? 'bg-red-50 border-red-100/80' : 'bg-slate-50 border-slate-100'
                  )}>
                    <p className={cn('text-[18px] font-bold leading-none', lateCount > 0 ? 'text-red-600' : 'text-slate-400')}>
                      {lateCount}
                    </p>
                    <p className={cn('text-[10px] mt-1', lateCount > 0 ? 'text-red-500' : 'text-slate-400')}>En attente</p>
                  </div>
                </div>

                {/* Actions */}
                <Link href={`/classes/${cls.id}`}>
                  <Button variant="outline" className="w-full mb-2" size="sm">
                    Voir les élèves
                  </Button>
                </Link>
                {(canWrite || canDelete) && (
                  <div className="flex gap-2">
                    {canWrite && (
                      <div className="flex-1">
                        <EditClassDialog classId={cls.id} currentName={cls.name} />
                      </div>
                    )}
                    {canDelete && (
                      <div className="flex-1">
                        <DeleteClassButton
                          classId={cls.id}
                          className={cls.name}
                          studentCount={cls.students.length}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
