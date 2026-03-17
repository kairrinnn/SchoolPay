'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useRouter } from 'next/navigation'
import { Trash2, Loader2, AlertTriangle } from 'lucide-react'

interface DeleteClassButtonProps {
  classId: string
  className: string
  studentCount: number
}

export function DeleteClassButton({ classId, className, studentCount }: DeleteClassButtonProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const handleDelete = async () => {
    setLoading(true)
    const res = await fetch(`/api/classes/${classId}`, { method: 'DELETE' })
    setLoading(false)

    if (!res.ok) {
      const json = await res.json()
      toast({ title: 'Impossible de supprimer', description: json.error, variant: 'destructive' })
      setOpen(false)
      return
    }

    toast({ title: 'Classe supprimée', description: `La classe "${className}" a été supprimée.` })
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="text-red-500 hover:text-red-600 hover:border-red-300"
          disabled={studentCount > 0}
          title={studentCount > 0 ? `${studentCount} élève(s) dans cette classe` : undefined}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Supprimer
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Supprimer la classe
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <p className="text-sm text-gray-600">
            Êtes-vous sûr de vouloir supprimer la classe <strong>"{className}"</strong> ?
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
