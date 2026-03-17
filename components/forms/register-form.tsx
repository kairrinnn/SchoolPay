'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { registerSchema } from '@/lib/validations'
import { Loader2 } from 'lucide-react'
import { signIn } from 'next-auth/react'

type FormData = z.infer<typeof registerSchema>

export function RegisterForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: FormData) => {
    setError('')
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const json = await res.json()
      setError(json.error || 'Erreur lors de l\'inscription')
      return
    }

    await signIn('credentials', { email: data.email, password: data.password, callbackUrl: '/dashboard' })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="schoolName">Nom de l'école</Label>
        <Input id="schoolName" placeholder="École Privée Al Nour" {...register('schoolName')} />
        {errors.schoolName && <p className="text-xs text-red-500">{errors.schoolName.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Votre nom</Label>
        <Input id="name" placeholder="Ahmed Benali" {...register('name')} />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="directeur@ecole.ma" {...register('email')} />
        {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Mot de passe</Label>
        <Input id="password" type="password" placeholder="Minimum 8 caractères" {...register('password')} />
        {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
      </div>
      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3 border border-red-200">
          {error}
        </div>
      )}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Créer mon espace école
      </Button>
    </form>
  )
}
