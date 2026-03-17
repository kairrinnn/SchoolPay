import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { updatePaymentSchema } from '@/lib/validations'
import { logAudit } from '@/lib/audit'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  // Bug 4: ACCOUNTANT can now edit payments (only DELETE remains restricted)
  const schoolId = (session.user as any).schoolId
  const userId = session.user.id!

  const existing = await prisma.payment.findFirst({ where: { id: params.id, schoolId } })
  if (!existing) return NextResponse.json({ error: 'Paiement non trouvé' }, { status: 404 })

  const body = await req.json()
  const parsed = updatePaymentSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Données invalides' }, { status: 400 })

  const { amount, month, year, paymentMethod, notes } = parsed.data

  // Check for unique constraint conflict if month/year changed
  if (month !== existing.month || year !== existing.year) {
    const conflict = await prisma.payment.findFirst({
      where: {
        studentId: existing.studentId,
        month,
        year,
        id: { not: params.id },
      },
    })
    if (conflict) {
      return NextResponse.json({ error: 'Un paiement existe déjà pour ce mois' }, { status: 409 })
    }
  }

  // Bug 2: Auto-calculate status from amount vs monthlyFee — never trust frontend status
  const student = await prisma.student.findUnique({
    where: { id: existing.studentId },
    select: { monthlyFee: true },
  })
  const computedStatus = student && amount >= student.monthlyFee ? 'PAID' : amount > 0 ? 'PARTIAL' : 'PENDING'

  const payment = await prisma.payment.update({
    where: { id: params.id },
    data: {
      amount,
      month,
      year,
      paymentMethod,
      status: computedStatus,
      notes,
      paidAt: computedStatus === 'PAID' ? (existing.paidAt ?? new Date()) : null,
    },
  })

  // Bug 5: Log before/after values for full auditability
  await logAudit({
    schoolId,
    userId,
    action: 'PAYMENT_EDITED',
    entityId: params.id,
    details: {
      before: { amount: existing.amount, status: existing.status },
      after: { amount: payment.amount, status: payment.status },
    },
  })

  return NextResponse.json(payment)
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const role = (session.user as any).role
  if (role === 'ACCOUNTANT') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  const schoolId = (session.user as any).schoolId
  const userId = session.user.id!

  const existing = await prisma.payment.findFirst({ where: { id: params.id, schoolId } })
  if (!existing) return NextResponse.json({ error: 'Paiement non trouvé' }, { status: 404 })

  await prisma.payment.delete({ where: { id: params.id } })
  await logAudit({ schoolId, userId, action: 'PAYMENT_DELETED', entityId: params.id })

  return NextResponse.json({ success: true })
}
