'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { useRouter } from 'next/navigation'
import { Bell, Loader2, MessageCircle } from 'lucide-react'

export function ReminderButton({ studentId, schoolId, userId, studentName, parentName, parentPhone }: {
  studentId: string
  schoolId: string
  userId: string
  studentName: string
  parentName: string
  parentPhone?: string
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(
    `Bonjour ${parentName}, ceci est un rappel que les frais scolaires de ${studentName} sont en attente. Merci de contacter l'administration.`
  )
  const { toast } = useToast()
  const router = useRouter()

  const handleSend = async () => {
    setLoading(true)
    const res = await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, message }),
    })
    setLoading(false)

    if (!res.ok) {
      toast({ title: 'Erreur', description: 'Erreur lors de l\'envoi du rappel', variant: 'destructive' })
      return
    }

    toast({ title: 'Rappel enregistré', description: 'Le rappel a été envoyé avec succès.' })
    setOpen(false)
    router.refresh()
  }

  const handleWhatsApp = () => {
    const phone = (parentPhone || '').replace(/\D/g, '')
    const encodedMessage = encodeURIComponent(message)
    window.open(`https://wa.me/${phone}?text=${encodedMessage}`, '_blank')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Bell className="h-4 w-4" />
          Envoyer un rappel
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Envoyer un rappel</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Message</Label>
            <Textarea
              rows={4}
              value={message}
              onChange={e => setMessage(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button onClick={handleSend} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
            {parentPhone && (
              <Button variant="outline" onClick={handleWhatsApp} className="gap-2 text-green-700 border-green-300 hover:bg-green-50">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </Button>
            )}
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
