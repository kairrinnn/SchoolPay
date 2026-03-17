import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import * as XLSX from 'xlsx'

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: 'Espèces',
  BANK_TRANSFER: 'Virement bancaire',
  CHECK: 'Chèque',
  MOBILE_PAYMENT: 'Paiement mobile',
}

const STATUS_LABELS: Record<string, string> = {
  PAID: 'Payé',
  PENDING: 'En attente',
  LATE: 'En retard',
  PARTIAL: 'Partiel',
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const schoolId = (session.user as any).schoolId

  const { searchParams } = new URL(req.url)
  const month = searchParams.get('month') ? parseInt(searchParams.get('month')!) : new Date().getMonth() + 1
  const year = searchParams.get('year') ? parseInt(searchParams.get('year')!) : new Date().getFullYear()

  const payments = await prisma.payment.findMany({
    where: { schoolId, month, year },
    include: {
      student: { include: { class: true } },
    },
    orderBy: [{ student: { lastName: 'asc' } }],
  })

  const rows = payments.map((p) => ({
    'Élève': `${p.student.firstName} ${p.student.lastName}`,
    'Classe': p.student.class.name,
    'Mois': `${month}/${year}`,
    'Montant versé (MAD)': p.amount,
    'Frais mensuel (MAD)': p.student.monthlyFee,
    'Solde restant (MAD)': Math.max(0, p.student.monthlyFee - p.amount),
    'Statut': STATUS_LABELS[p.status] || p.status,
    'Mode de paiement': PAYMENT_METHOD_LABELS[p.paymentMethod] || p.paymentMethod,
    'Notes': p.notes || '',
    'Date': p.createdAt.toLocaleDateString('fr-MA'),
  }))

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [
    { wch: 25 }, { wch: 15 }, { wch: 10 }, { wch: 18 }, { wch: 18 },
    { wch: 18 }, { wch: 12 }, { wch: 20 }, { wch: 25 }, { wch: 15 },
  ]
  XLSX.utils.book_append_sheet(wb, ws, 'Paiements')

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new Response(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="paiements_${month}-${year}.xlsx"`,
    },
  })
}
