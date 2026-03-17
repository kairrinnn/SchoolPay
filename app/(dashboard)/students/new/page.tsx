import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { redirect } from 'next/navigation'
import { StudentForm } from '@/components/forms/student-form'
import { BookOpen } from 'lucide-react'

export default async function NewStudentPage() {
  const session = await auth()
  const role = (session?.user as any)?.role
  const schoolId = (session?.user as any)?.schoolId

  if (role === 'ACCOUNTANT') redirect('/students')

  const classes = await prisma.class.findMany({
    where: { schoolId },
    orderBy: { name: 'asc' },
  })

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { defaultMonthlyFee: true },
  })

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="text-center md:text-left">
        <h1 className="text-[36px] font-extrabold text-slate-900 tracking-tight font-display">Nouvel étudiant</h1>
        <p className="text-[15px] font-medium text-slate-500 mt-2">Enregistrez un nouvel élève pour commencer à gérer sa scolarité.</p>
      </div>
      
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-2xl shadow-slate-200/40 overflow-hidden">
        <div className="bg-slate-50/50 px-8 py-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-slate-400 uppercase tracking-[0.2em]">Formulaire d'inscription</h2>
            <div className="flex gap-2">
               <span className="w-2 h-2 rounded-full bg-primary/20" />
               <span className="w-2 h-2 rounded-full bg-primary/20" />
               <span className="w-2 h-2 rounded-full bg-primary/60 animate-pulse" />
            </div>
        </div>
        <div className="p-8 md:p-12">
          <StudentForm classes={classes} defaultFee={school?.defaultMonthlyFee || 0} />
        </div>
      </div>
      
      <div className="bg-primary/5 rounded-[2rem] p-8 border border-primary/10 flex flex-col md:flex-row items-center gap-6">
         <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-md shrink-0">
            <BookOpen className="h-6 w-6 text-primary" />
         </div>
         <div className="text-center md:text-left">
            <p className="text-[14px] font-bold text-slate-900">Besoin d'aide ?</p>
            <p className="text-[12px] font-medium text-slate-500 mt-1">Tous les champs marqués d'une étoile (*) sont obligatoires pour valider l'inscription.</p>
         </div>
      </div>
    </div>
  )
}
