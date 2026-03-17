import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { paymentSchema } from '@/lib/validations'
import { logAudit } from '@/lib/audit'

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const schoolId = (session.user as any).schoolId
  const userId = session.user.id!

  const body = await req.json()
  const parsed = paymentSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Données invalides' }, { status: 400 })

  const student = await prisma.student.findFirst({
    where: { id: parsed.data.studentId, schoolId },
  })
  if (!student) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 })

  // Additive model: accumulate payments for the same month instead of overwriting
  const existingPayment = await prisma.payment.findFirst({
    where: { studentId: parsed.data.studentId, month: parsed.data.month, year: parsed.data.year },
  })
  const totalAmount = existingPayment ? existingPayment.amount + parsed.data.amount : parsed.data.amount
  const status = totalAmount >= student.monthlyFee ? 'PAID' : totalAmount > 0 ? 'PARTIAL' : 'PENDING'
  const paidAt = status === 'PAID' ? new Date() : null

  try {
    const payment = await prisma.payment.upsert({
      where: {
        studentId_month_year: {
          studentId: parsed.data.studentId,
          month: parsed.data.month,
          year: parsed.data.year,
        },
      },
      update: {
        amount: totalAmount,
        paymentMethod: parsed.data.paymentMethod,
        status,
        paidAt,
        notes: parsed.data.notes,
      },
      create: {
        studentId: parsed.data.studentId,
        schoolId,
        amount: totalAmount,
        month: parsed.data.month,
        year: parsed.data.year,
        paymentMethod: parsed.data.paymentMethod,
        status,
        paidAt,
        notes: parsed.data.notes,
      },
    })

    await logAudit({ schoolId, userId, action: 'PAYMENT_RECORDED', entityId: payment.id })

    return NextResponse.json(payment, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur lors de l\'enregistrement' }, { status: 500 })
  }
}
