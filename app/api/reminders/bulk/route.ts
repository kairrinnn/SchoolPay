import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role === 'ACCOUNTANT') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId
  const userId = session.user.id

  const { studentIds, message } = await req.json()

  if (!Array.isArray(studentIds) || !message) {
    return NextResponse.json({ error: 'Données invalides' }, { status: 400 })
  }

  // Verify all students belong to school and are active
  const students = await prisma.student.findMany({
    where: {
      id: { in: studentIds },
      schoolId,
      status: { notIn: ['GRADUATED', 'LEFT_SCHOOL'] },
    },
    select: { id: true },
  })

  if (students.length === 0) {
    return NextResponse.json({ error: 'Aucun élève trouvé' }, { status: 400 })
  }

  const reminders = await prisma.reminder.createMany({
    data: students.map(s => ({
      studentId: s.id,
      schoolId,
      sentById: userId!,
      message,
    })),
  })

  return NextResponse.json({ count: reminders.count }, { status: 201 })
}
