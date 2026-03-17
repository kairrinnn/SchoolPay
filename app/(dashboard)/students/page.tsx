import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { UserPlus } from 'lucide-react'
import { StudentsTable } from '@/components/tables/students-table'
import { ExportButton } from '@/components/forms/export-button'

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: { q?: string; classId?: string }
}) {
  const session = await auth()
  const schoolId = (session?.user as any)?.schoolId
  const role = (session?.user as any)?.role

  const where: any = { schoolId }
  if (searchParams.q) {
    where.OR = [
      { firstName: { contains: searchParams.q, mode: 'insensitive' } },
      { lastName: { contains: searchParams.q, mode: 'insensitive' } },
      { parentName: { contains: searchParams.q, mode: 'insensitive' } },
    ]
  }
  if (searchParams.classId) {
    where.classId = searchParams.classId
  }

  const [students, classes] = await Promise.all([
    prisma.student.findMany({
      where,
      include: {
        class: { select: { name: true } },
        payments: {
          where: {
            month: new Date().getMonth() + 1,
            year: new Date().getFullYear(),
          },
          select: { status: true, amount: true },
        },
      },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    }),
    prisma.class.findMany({
      where: { schoolId },
      orderBy: { name: 'asc' },
    }),
  ])

  const canWrite = role === 'DIRECTOR' || role === 'ADMIN'

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-[32px] font-extrabold text-slate-900 tracking-tight font-display">Élèves</h1>
          <p className="text-[14px] font-medium text-slate-500 mt-1">{students.length} membres inscrits dans votre établissement.</p>
        </div>
        <div className="flex items-center gap-3">
          <ExportButton href="/api/exports/students" label="Exporter la liste" />
          {canWrite && (
            <Link href="/students/new">
              <Button size="lg" className="rounded-2xl px-6 font-bold shadow-lg shadow-primary/25 bg-primary hover:bg-primary/90 transition-all hover:scale-105">
                <UserPlus className="h-4 w-4 mr-2" />
                Nouvel étudiant
              </Button>
            </Link>
          )}
        </div>
      </div>

      <StudentsTable students={students} classes={classes} canWrite={canWrite} />
    </div>
  )
}
