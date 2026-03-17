'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { useRouter } from 'next/navigation'
import { Send, Loader2 } from 'lucide-react'

interface Student {
  id: string
  firstName: string
  lastName: string
  parentName: string
  parentPhone: string
}

export function SendBulkReminderButton({ students }: { students: Student[] }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(
    'Bonjour, ceci est un rappel que les frais scolaires de votre enfant sont en attente pour ce mois. Merci de contacter l\'administration.'
  )
  const { toast } = useToast()
  const router = useRouter()

  const handleSend = async () => {
    setLoading(true)
    const res = await fetch('/api/reminders/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentIds: students.map(s => s.id),
        message,
      }),
    })
    setLoading(false)

    if (!res.ok) {
      toast({ title: 'Erreur', description: 'Erreur lors de l\'envoi', variant: 'destructive' })
      return
    }

    toast({ title: 'Rappels envoyés', description: `${students.length} rappel(s) enregistré(s).` })
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Send className="h-4 w-4" />
          Envoyer à tous ({students.length})
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Envoyer un rappel groupé</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <p className="text-sm text-gray-600">
            Ce rappel sera enregistré pour <strong>{students.length}</strong> élève(s) avec des paiements en attente.
          </p>
          <div className="space-y-2">
            <Label>Message</Label>
            <Textarea rows={4} value={message} onChange={e => setMessage(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSend} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Envoyer les rappels
            </Button>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
