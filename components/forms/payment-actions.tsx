'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { useRouter } from 'next/navigation'
import { PlusCircle, Loader2 } from 'lucide-react'
import { MONTHS_FR, PAYMENT_METHOD_LABELS, formatCurrency } from '@/lib/utils'

interface Payment {
  month: number
  year: number
  amount: number
}

interface Student {
  id: string
  firstName: string
  lastName: string
  monthlyFee: number
  payments?: Payment[]
}

export function PaymentActions({ student }: { student: Student }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const currentMonth = new Date().getMonth() + 1
  const currentYear = new Date().getFullYear()

  const [month, setMonth] = useState(currentMonth.toString())
  const [year, setYear] = useState(currentYear.toString())
  const [amount, setAmount] = useState(student.monthlyFee.toString())

  // Find existing payment for selected month/year to show already-paid info
  const existingPayment = student.payments?.find(
    p => p.month === parseInt(month) && p.year === parseInt(year)
  )
  const alreadyPaid = existingPayment?.amount ?? 0
  const remaining = Math.max(0, student.monthlyFee - alreadyPaid)
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [notes, setNotes] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: student.id,
        amount: parseFloat(amount),
        month: parseInt(month),
        year: parseInt(year),
        paymentMethod,
        notes,
      }),
    })

    setLoading(false)

    if (!res.ok) {
      const json = await res.json()
      toast({ title: 'Erreur', description: json.error || 'Erreur lors de l\'enregistrement', variant: 'destructive' })
      return
    }

    toast({ title: 'Paiement enregistré', description: `Paiement de ${amount} MAD enregistré.` })
    setOpen(false)
    setNotes('')
    setPaymentMethod('CASH')
    router.refresh()
  }

  const years = [currentYear - 1, currentYear, currentYear + 1]

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <PlusCircle className="h-4 w-4" />
          Enregistrer un paiement
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enregistrer un paiement</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Mois</Label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[9,10,11,12,1,2,3,4,5,6].map(m => (
                    <SelectItem key={m} value={m.toString()}>{MONTHS_FR[m]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Année</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {years.map(y => (
                    <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Montant (MAD)</Label>
            <Input type="number" min="0" step="50" value={amount} onChange={e => setAmount(e.target.value)} />
            {alreadyPaid > 0 && (
              <div className="text-xs text-orange-600 bg-orange-50 rounded px-2 py-1.5 space-y-0.5">
                <p>Déjà versé ce mois : <span className="font-semibold">{formatCurrency(alreadyPaid)}</span></p>
                <p>Solde restant : <span className="font-semibold">{formatCurrency(remaining)}</span></p>
                <p className="text-orange-400">Le nouveau versement sera ajouté au montant existant.</p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Mode de paiement</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(PAYMENT_METHOD_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Notes (optionnel)</Label>
            <Textarea placeholder="Commentaire sur ce paiement..." value={notes} onChange={e => setNotes(e.target.value)} rows={2} />
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
