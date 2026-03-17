import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { studentStatusSchema } from '@/lib/validations'
import { logAudit } from '@/lib/audit'

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role === 'ACCOUNTANT') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId
  const userId = session.user.id!

  const existing = await prisma.student.findFirst({ where: { id: params.id, schoolId } })
  if (!existing) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 })

  const body = await req.json()
  const parsed = studentStatusSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })

  const student = await prisma.student.update({
    where: { id: params.id },
    data: { status: parsed.data.status },
  })

  await logAudit({
    schoolId,
    userId,
    action: 'STUDENT_EDITED',
    entityId: params.id,
    details: { field: 'status', from: existing.status, to: parsed.data.status },
  })

  return NextResponse.json(student)
}
