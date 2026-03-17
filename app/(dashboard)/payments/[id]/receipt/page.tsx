import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import { formatCurrency, formatMonth, PAYMENT_METHOD_LABELS, STATUS_LABELS } from '@/lib/utils'
import { PrintButton } from './print-button'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function ReceiptPage({ params }: { params: { id: string } }) {
  const session = await auth()
  const schoolId = (session?.user as any)?.schoolId

  const payment = await prisma.payment.findFirst({
    where: { id: params.id, schoolId },
    include: {
      student: { include: { class: true } },
      school: { select: { name: true, address: true, phone: true, email: true } },
    },
  })

  if (!payment) notFound()

  const receiptNumber = `REC-${payment.id.slice(-8).toUpperCase()}`
  const remainingBalance = payment.status === 'PARTIAL'
    ? payment.student.monthlyFee - payment.amount
    : 0

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back + Print buttons — hidden on print */}
      <div className="flex items-center justify-between mb-6 print:hidden">
        <Link href={`/students/${payment.student.id}`} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
          <ArrowLeft className="h-4 w-4" />
          Retour au profil
        </Link>
        <PrintButton />
      </div>

      {/* Receipt card */}
      <div className="bg-white border rounded-xl p-8 shadow-sm print:shadow-none print:border-none print:rounded-none">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 pb-6 border-b">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{payment.school.name}</h1>
            {payment.school.address && <p className="text-sm text-gray-500 mt-1">{payment.school.address}</p>}
            {payment.school.phone && <p className="text-sm text-gray-500">{payment.school.phone}</p>}
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-blue-700">REÇU DE PAIEMENT</p>
            <p className="text-sm text-gray-500 mt-1">{receiptNumber}</p>
            <p className="text-sm text-gray-500">
              {new Date(payment.createdAt).toLocaleDateString('fr-MA', {
                day: '2-digit', month: 'long', year: 'numeric'
              })}
            </p>
          </div>
        </div>

        {/* Student Info */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Élève</p>
            <p className="text-base font-semibold text-gray-900">{payment.student.firstName} {payment.student.lastName}</p>
            <p className="text-sm text-gray-500">{payment.student.class.name}</p>
            <p className="text-sm text-gray-500">Parent : {payment.student.parentName}</p>
            <p className="text-sm text-gray-500">Tél : {payment.student.parentPhone}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Détails du paiement</p>
            <p className="text-sm text-gray-700">Période : <span className="font-medium">{formatMonth(payment.month, payment.year)}</span></p>
            <p className="text-sm text-gray-700">Mode : <span className="font-medium">{PAYMENT_METHOD_LABELS[payment.paymentMethod] || payment.paymentMethod}</span></p>
            <p className="text-sm text-gray-700">Statut : <span className="font-medium">{STATUS_LABELS[payment.status] || payment.status}</span></p>
          </div>
        </div>

        {/* Amount */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6 print:bg-white print:border">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">Frais mensuels</p>
              <p className="text-sm text-gray-500">Montant versé</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700">{formatCurrency(payment.student.monthlyFee)}</p>
              <p className="text-lg font-bold text-gray-900">{formatCurrency(payment.amount)}</p>
            </div>
          </div>
          {remainingBalance > 0 && (
            <div className="flex justify-between items-center mt-3 pt-3 border-t">
              <p className="text-sm font-semibold text-orange-700">Solde restant</p>
              <p className="text-sm font-bold text-orange-700">{formatCurrency(remainingBalance)}</p>
            </div>
          )}
        </div>

        {/* Notes */}
        {payment.notes && (
          <div className="mb-6">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Notes</p>
            <p className="text-sm text-gray-600">{payment.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="pt-6 border-t flex justify-between items-end">
          <p className="text-xs text-gray-400">Document généré le {new Date().toLocaleDateString('fr-MA')}</p>
          <div className="text-right">
            <div className="w-32 border-t border-gray-400 mt-8 pt-1">
              <p className="text-xs text-gray-500 text-center">Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
