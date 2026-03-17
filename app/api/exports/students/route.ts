import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import * as XLSX from 'xlsx'

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  GRADUATED: 'Diplômé',
  LEFT_SCHOOL: 'Parti',
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PAID: 'Payé',
  PENDING: 'En attente',
  LATE: 'En retard',
  PARTIAL: 'Partiel',
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const schoolId = (session.user as any).schoolId

  const currentMonth = new Date().getMonth() + 1
  const currentYear = new Date().getFullYear()

  const students = await prisma.student.findMany({
    where: { schoolId },
    include: {
      class: true,
      payments: {
        where: { month: currentMonth, year: currentYear },
        select: { amount: true, status: true },
      },
    },
    orderBy: [{ lastName: 'asc' }],
  })

  const rows = students.map((s) => {
    const currentPayment = s.payments[0]
    const amountPaid = currentPayment?.amount ?? 0
    const paymentStatus = currentPayment ? (PAYMENT_STATUS_LABELS[currentPayment.status] || currentPayment.status) : 'Aucun paiement'
    const remaining = Math.max(0, s.monthlyFee - amountPaid)

    return {
      'Prénom': s.firstName,
      'Nom': s.lastName,
      'Classe': s.class.name,
      'Statut élève': STATUS_LABELS[s.status] || s.status,
      'Frais mensuel (MAD)': s.monthlyFee,
      'Payé ce mois (MAD)': amountPaid,
      'Reste à percevoir (MAD)': remaining,
      'Statut paiement (ce mois)': paymentStatus,
      'Parent': s.parentName,
      'Téléphone': s.parentPhone,
    }
  })

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [
    { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 14 }, { wch: 18 },
    { wch: 18 }, { wch: 20 }, { wch: 22 }, { wch: 20 }, { wch: 18 },
  ]
  XLSX.utils.book_append_sheet(wb, ws, 'Élèves')

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new Response(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="eleves_${currentMonth}-${currentYear}.xlsx"`,
    },
  })
}
