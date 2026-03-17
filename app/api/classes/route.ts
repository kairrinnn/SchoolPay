import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { classSchema } from '@/lib/validations'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const schoolId = (session.user as any).schoolId

  const classes = await prisma.class.findMany({
    where: { schoolId },
    include: { _count: { select: { students: true } } },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(classes)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role === 'ACCOUNTANT') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId

  const body = await req.json()
  const parsed = classSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Nom de classe requis' }, { status: 400 })

  try {
    const cls = await prisma.class.create({ data: { ...parsed.data, schoolId } })
    return NextResponse.json(cls, { status: 201 })
  } catch (e: any) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Cette classe existe déjà' }, { status: 409 })
    throw e
  }
}
