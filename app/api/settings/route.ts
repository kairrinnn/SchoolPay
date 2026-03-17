import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { settingsSchema } from '@/lib/validations'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const schoolId = (session.user as any).schoolId

  const school = await prisma.school.findUnique({ where: { id: schoolId } })
  if (!school) return NextResponse.json({ error: 'École non trouvée' }, { status: 404 })

  return NextResponse.json(school)
}

export async function PUT(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role !== 'DIRECTOR') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId

  const body = await req.json()
  const parsed = settingsSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Données invalides' }, { status: 400 })

  const school = await prisma.school.update({
    where: { id: schoolId },
    data: parsed.data,
  })

  return NextResponse.json(school)
}
