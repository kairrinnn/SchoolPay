import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { classSchema } from '@/lib/validations'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role === 'ACCOUNTANT') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId

  const existing = await prisma.class.findFirst({ where: { id: params.id, schoolId } })
  if (!existing) return NextResponse.json({ error: 'Classe non trouvée' }, { status: 404 })

  const body = await req.json()
  const parsed = classSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Nom de classe requis' }, { status: 400 })

  try {
    const cls = await prisma.class.update({
      where: { id: params.id },
      data: { name: parsed.data.name },
    })
    return NextResponse.json(cls)
  } catch (e: any) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Ce nom de classe est déjà utilisé' }, { status: 409 })
    throw e
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role !== 'DIRECTOR') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId

  const existing = await prisma.class.findFirst({ where: { id: params.id, schoolId } })
  if (!existing) return NextResponse.json({ error: 'Classe non trouvée' }, { status: 404 })

  const studentCount = await prisma.student.count({ where: { classId: params.id, schoolId } })
  if (studentCount > 0) {
    return NextResponse.json(
      { error: `Cette classe contient ${studentCount} élève(s). Déplacez-les avant de supprimer la classe.`, count: studentCount },
      { status: 409 }
    )
  }

  await prisma.class.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
