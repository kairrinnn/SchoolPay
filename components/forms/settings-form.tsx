'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { settingsSchema } from '@/lib/validations'
import { useToast } from '@/components/ui/use-toast'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

type FormData = z.infer<typeof settingsSchema>

interface School {
  id: string
  name: string
  address: string | null
  phone: string | null
  email: string | null
  defaultMonthlyFee: number
  reminderTemplate: string
}

export function SettingsForm({ school }: { school: School }) {
  const { toast } = useToast()
  const router = useRouter()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: school.name,
      address: school.address || '',
      phone: school.phone || '',
      email: school.email || '',
      defaultMonthlyFee: school.defaultMonthlyFee,
      reminderTemplate: school.reminderTemplate,
    },
  })

  const onSubmit = async (data: FormData) => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      toast({ title: 'Erreur', description: 'Erreur lors de la sauvegarde', variant: 'destructive' })
      return
    }

    toast({ title: 'Paramètres sauvegardés', description: 'Les modifications ont été enregistrées.' })
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label>Nom de l'école *</Label>
        <Input {...register('name')} placeholder="École Privée Al Nour" />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Téléphone</Label>
          <Input {...register('phone')} placeholder="+212 5 22 00 00 00" />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input {...register('email')} type="email" placeholder="contact@ecole.ma" />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Adresse</Label>
        <Input {...register('address')} placeholder="12 Rue Hassan II, Casablanca" />
      </div>

      <div className="space-y-2">
        <Label>Frais mensuels par défaut (MAD)</Label>
        <Input type="number" min="0" step="50" {...register('defaultMonthlyFee')} />
        {errors.defaultMonthlyFee && <p className="text-xs text-red-500">{errors.defaultMonthlyFee.message}</p>}
        <p className="text-xs text-gray-500">Ce montant sera pré-rempli lors de l'ajout d'un nouvel élève.</p>
      </div>

      <div className="space-y-2">
        <Label>Template de rappel</Label>
        <Textarea rows={3} {...register('reminderTemplate')} />
        <p className="text-xs text-gray-500">
          Variables disponibles: {'{parentName}'}, {'{studentName}'}, {'{month}'}
        </p>
        {errors.reminderTemplate && <p className="text-xs text-red-500">{errors.reminderTemplate.message}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Sauvegarder les paramètres
      </Button>
    </form>
  )
}
