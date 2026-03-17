import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { studentSchema } from '@/lib/validations'

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const schoolId = (session.user as any).schoolId

  const student = await prisma.student.findFirst({
    where: { id: params.id, schoolId },
    include: { class: true, payments: { orderBy: [{ year: 'desc' }, { month: 'desc' }] } },
  })

  if (!student) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 })
  return NextResponse.json(student)
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role === 'ACCOUNTANT') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId

  const body = await req.json()
  const parsed = studentSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Données invalides' }, { status: 400 })

  const existing = await prisma.student.findFirst({ where: { id: params.id, schoolId } })
  if (!existing) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 })

  const student = await prisma.student.update({
    where: { id: params.id },
    data: parsed.data,
  })

  return NextResponse.json(student)
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role !== 'DIRECTOR') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId

  const existing = await prisma.student.findFirst({ where: { id: params.id, schoolId } })
  if (!existing) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 })

  await prisma.student.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
