import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { studentSchema } from '@/lib/validations'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const schoolId = (session.user as any).schoolId

  const students = await prisma.student.findMany({
    where: { schoolId },
    include: { class: true },
    orderBy: [{ lastName: 'asc' }],
  })

  return NextResponse.json(students)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role === 'ACCOUNTANT') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId

  const body = await req.json()
  const parsed = studentSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Données invalides', details: parsed.error.flatten() }, { status: 400 })

  // Verify class belongs to school
  const cls = await prisma.class.findFirst({ where: { id: parsed.data.classId, schoolId } })
  if (!cls) return NextResponse.json({ error: 'Classe invalide' }, { status: 400 })

  // Guard against duplicates (same name in same class)
  const existing = await prisma.student.findFirst({
    where: {
      schoolId,
      firstName: { equals: parsed.data.firstName, mode: 'insensitive' },
      lastName: { equals: parsed.data.lastName, mode: 'insensitive' },
      classId: parsed.data.classId,
    },
  })
  if (existing) return NextResponse.json({ error: `Un élève nommé ${parsed.data.firstName} ${parsed.data.lastName} existe déjà dans cette classe.` }, { status: 409 })

  const student = await prisma.student.create({
    data: { ...parsed.data, schoolId },
  })

  return NextResponse.json(student, { status: 201 })
}
