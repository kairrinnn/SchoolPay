import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { notFound, redirect } from 'next/navigation'
import { StudentForm } from '@/components/forms/student-form'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default async function EditStudentPage({ params }: { params: { id: string } }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  const schoolId = (session?.user as any)?.schoolId

  if (role === 'ACCOUNTANT') redirect('/students')

  const [student, classes] = await Promise.all([
    prisma.student.findFirst({
      where: { id: params.id, schoolId },
    }),
    prisma.class.findMany({
      where: { schoolId },
      orderBy: { name: 'asc' },
    }),
  ])

  if (!student) notFound()

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/students/${student.id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
        </Link>
      </div>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Modifier l'élève</h1>
        <p className="text-sm text-gray-500 mt-1">{student.firstName} {student.lastName}</p>
      </div>
      <div className="bg-white rounded-xl border p-6">
        <StudentForm classes={classes} student={student} defaultFee={student.monthlyFee} />
      </div>
    </div>
  )
}
