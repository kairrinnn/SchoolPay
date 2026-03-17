'use client'
import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useRouter } from 'next/navigation'
import { Trash2, Loader2, AlertTriangle } from 'lucide-react'

interface DeletePaymentButtonProps {
  paymentId: string
  label: string // e.g. "Mars 2026"
}

export function DeletePaymentButton({ paymentId, label }: DeletePaymentButtonProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const handleDelete = async () => {
    setLoading(true)
    const res = await fetch(`/api/payments/${paymentId}`, { method: 'DELETE' })
    setLoading(false)

    if (!res.ok) {
      const json = await res.json()
      toast({ title: 'Erreur', description: json.error || 'Erreur lors de la suppression', variant: 'destructive' })
      setOpen(false)
      return
    }

    toast({ title: 'Paiement supprimé', description: `Le paiement de ${label} a été supprimé.` })
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded" title="Supprimer">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Supprimer le paiement
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <p className="text-sm text-gray-600">
            Êtes-vous sûr de vouloir supprimer le paiement de <strong>{label}</strong> ?
            Cette action est irréversible.
          </p>
          <div className="flex gap-2">
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Supprimer
            </Button>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
