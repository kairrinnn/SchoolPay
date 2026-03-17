import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { reminderSchema } from '@/lib/validations'

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role === 'ACCOUNTANT') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId
  const userId = session.user.id

  const body = await req.json()
  const parsed = reminderSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Données invalides' }, { status: 400 })

  const student = await prisma.student.findFirst({
    where: { id: parsed.data.studentId, schoolId },
  })
  if (!student) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 })

  const reminder = await prisma.reminder.create({
    data: {
      studentId: parsed.data.studentId,
      schoolId,
      sentById: userId!,
      message: parsed.data.message,
    },
  })

  return NextResponse.json(reminder, { status: 201 })
}
