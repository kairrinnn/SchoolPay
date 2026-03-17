'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { studentSchema } from '@/lib/validations'
import { Loader2 } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

type FormData = z.infer<typeof studentSchema>

interface Class { id: string; name: string }
interface Student {
  id: string; firstName: string; lastName: string; classId: string
  parentName: string; parentPhone: string; monthlyFee: number; notes?: string | null
}

export function StudentForm({ classes, student, defaultFee }: {
  classes: Class[]
  student?: Student
  defaultFee: number
}) {
  const router = useRouter()
  const { toast } = useToast()
  const isEdit = !!student

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(studentSchema),
    mode: 'onChange',
    defaultValues: {
      firstName: student?.firstName || '',
      lastName: student?.lastName || '',
      classId: student?.classId || '',
      parentName: student?.parentName || '',
      parentPhone: student?.parentPhone || '',
      monthlyFee: student?.monthlyFee || defaultFee,
      notes: student?.notes || '',
    },
  })

  const onSubmit = async (data: FormData) => {
    const url = isEdit ? `/api/students/${student.id}` : '/api/students'
    const method = isEdit ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const json = await res.json()
      toast({ title: 'Erreur', description: json.error || 'Une erreur est survenue', variant: 'destructive' })
      return
    }

    const json = await res.json()
    toast({ title: isEdit ? 'Élève modifié' : 'Élève ajouté', description: `${data.firstName} ${data.lastName} a été ${isEdit ? 'modifié' : 'ajouté'} avec succès.` })
    router.push(isEdit ? `/students/${student.id}` : `/students/${json.id}`)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="space-y-6">
        <h3 className="text-[14px] font-bold text-slate-900 uppercase tracking-widest border-l-4 border-primary pl-4">État Civil</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <Label htmlFor="firstName" className="text-[13px] font-bold text-slate-700 ml-1">Prénom de l'élève</Label>
            <Input id="firstName" placeholder="ex: Amine" className="h-12 rounded-2xl border-slate-200 bg-slate-50/30 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all font-medium text-[14px]" {...register('firstName')} />
            {errors.firstName && <p className="text-xs font-bold text-red-500 mt-1 ml-1">{errors.firstName.message}</p>}
          </div>
          <div className="space-y-2.5">
            <Label htmlFor="lastName" className="text-[13px] font-bold text-slate-700 ml-1">Nom de l'élève</Label>
            <Input id="lastName" placeholder="ex: Karimi" className="h-12 rounded-2xl border-slate-200 bg-slate-50/30 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all font-medium text-[14px]" {...register('lastName')} />
            {errors.lastName && <p className="text-xs font-bold text-red-500 mt-1 ml-1">{errors.lastName.message}</p>}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-[14px] font-bold text-slate-900 uppercase tracking-widest border-l-4 border-violet-500 pl-4">Scolarité & Classe</h3>
        <div className="space-y-2.5">
          <Label htmlFor="classId" className="text-[13px] font-bold text-slate-700 ml-1">Assigner à une classe</Label>
          <Select onValueChange={(v) => setValue('classId', v, { shouldValidate: true })} defaultValue={student?.classId}>
            <SelectTrigger className="h-12 rounded-2xl border-slate-200 bg-slate-50/30 focus:ring-primary/20 transition-all font-medium text-[14px]">
              <SelectValue placeholder="Sélectionner le groupe de l'élève" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl shrink-0 p-2">
              {classes.map(c => (
                <SelectItem key={c.id} value={c.id} className="rounded-xl font-medium">{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.classId && <p className="text-xs font-bold text-red-500 mt-1 ml-1">{errors.classId.message}</p>}
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-[14px] font-bold text-slate-900 uppercase tracking-widest border-l-4 border-emerald-500 pl-4">Responsable Légal</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <Label htmlFor="parentName" className="text-[13px] font-bold text-slate-700 ml-1">Nom complet du tuteur</Label>
            <Input id="parentName" placeholder="ex: Hassan Karimi" className="h-12 rounded-2xl border-slate-200 bg-slate-50/30 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all font-medium text-[14px]" {...register('parentName')} />
            {errors.parentName && <p className="text-xs font-bold text-red-500 mt-1 ml-1">{errors.parentName.message}</p>}
          </div>
          <div className="space-y-2.5">
            <Label htmlFor="parentPhone" className="text-[13px] font-bold text-slate-700 ml-1">Téléphone de contact</Label>
            <Input id="parentPhone" placeholder="+212 6..." className="h-12 rounded-2xl border-slate-200 bg-slate-50/30 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all font-medium text-[14px]" {...register('parentPhone')} />
            {errors.parentPhone && <p className="text-xs font-bold text-red-500 mt-1 ml-1">{errors.parentPhone.message}</p>}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-[14px] font-bold text-slate-900 uppercase tracking-widest border-l-4 border-amber-500 pl-4">Tarification</h3>
        <div className="space-y-2.5">
          <Label htmlFor="monthlyFee" className="text-[13px] font-bold text-slate-700 ml-1">Frais mensuels fixés (MAD)</Label>
          <div className="relative group">
            <Input id="monthlyFee" type="number" min="0" step="50" className="h-12 rounded-2xl border-slate-200 bg-slate-50/30 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all font-extrabold text-[16px] pl-12" {...register('monthlyFee')} />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400 group-focus-within:text-primary transition-colors">DH</div>
          </div>
          {errors.monthlyFee && <p className="text-xs font-bold text-red-500 mt-1 ml-1">{errors.monthlyFee.message}</p>}
        </div>
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="notes" className="text-[13px] font-bold text-slate-700 ml-1">Notes administratives (optionnel)</Label>
        <Textarea id="notes" placeholder="Antécédents, besoins spécifiques, etc..." className="rounded-[2rem] border-slate-200 bg-slate-50/30 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all font-medium text-[14px] min-h-[120px] p-6" {...register('notes')} />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-100">
        <Button type="submit" disabled={isSubmitting} className="flex-1 h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-extrabold text-[15px] shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]">
          {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
          {isEdit ? 'Mettre à jour le profil' : 'Finaliser l\'inscription'}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()} className="h-14 px-8 rounded-2xl border-slate-200 font-bold text-slate-500 hover:bg-slate-50 transition-all">
          Annuler
        </Button>
      </div>
    </form>
  )
}
