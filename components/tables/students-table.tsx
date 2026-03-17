'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, ChevronRight, BookOpen } from 'lucide-react'
import { formatCurrency, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { PaymentStatus } from '@prisma/client'

interface Student {
  id: string
  firstName: string
  lastName: string
  parentName: string
  parentPhone: string
  monthlyFee: number
  class: { name: string }
  payments: { status: PaymentStatus; amount: number }[]
}

interface Class {
  id: string
  name: string
}

export function StudentsTable({ students, classes, canWrite }: {
  students: Student[]
  classes: Class[]
  canWrite: boolean
}) {
  const [search, setSearch] = useState('')
  const [selectedClass, setSelectedClass] = useState('all')

  const filtered = students.filter(s => {
    const matchesSearch = search === '' ||
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      s.parentName.toLowerCase().includes(search.toLowerCase())
    const matchesClass = selectedClass === 'all' || s.class.name === selectedClass
    return matchesSearch && matchesClass
  })

  return (
    <div className="space-y-6">
      {/* Filters & Actions Bar */}
      <div className="backdrop-blur-sm bg-white/40 p-2 rounded-[2rem] border border-slate-200/50 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full flex items-center px-4 bg-white rounded-full border border-slate-200 shadow-sm focus-within:border-primary/50 transition-all group">
          <Search className="h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input
            placeholder="Rechercher par nom ou parent..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border-0 bg-transparent focus-visible:ring-0 text-[14px] font-medium h-12 py-0 placeholder:text-slate-400"
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger className="w-full md:w-[200px] h-12 rounded-full border-slate-200 bg-white shadow-sm font-bold text-[13px] text-slate-700 px-6 focus:ring-primary/20">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-slate-400" />
                <SelectValue placeholder="Toutes les classes" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-2">
              <SelectItem value="all" className="rounded-xl font-bold">Toutes les classes</SelectItem>
              {classes.map(c => (
                <SelectItem key={c.id} value={c.name} className="rounded-xl font-medium">{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Modern Table Container */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200/50 overflow-hidden shadow-xl shadow-slate-200/30">
        {filtered.length === 0 ? (
          <div className="text-center py-24 bg-slate-50/20">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
               <Search className="h-6 w-6 text-slate-300" />
            </div>
            <p className="text-slate-900 font-bold text-[18px]">Aucun résultat</p>
            <p className="text-slate-400 text-sm mt-1 font-medium">Réessayez avec d'autres critères.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50/40 border-b border-slate-100">
                  <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] px-8 py-5">Identité Étudiant</th>
                  <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] px-6 py-5 hidden md:table-cell">Groupe / Classe</th>
                  <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] px-6 py-5 hidden lg:table-cell">Contact Parent</th>
                  <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] px-6 py-5 hidden md:table-cell">Scolarité</th>
                  <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] px-6 py-5 text-center">État de Paiement</th>
                  <th className="px-8 py-5 w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((student, i) => {
                  const currentPayment = student.payments[0]
                  const initials = `${student.firstName[0]}${student.lastName[0]}`
                  const avatarColorClass = (initials.charCodeAt(0) % 5 === 0) ? 'bg-indigo-50 text-indigo-600' : 
                                         (initials.charCodeAt(0) % 5 === 1) ? 'bg-violet-50 text-violet-600' :
                                         (initials.charCodeAt(0) % 5 === 2) ? 'bg-emerald-50 text-emerald-600' :
                                         (initials.charCodeAt(0) % 5 === 3) ? 'bg-amber-50 text-amber-600' : 'bg-cyan-50 text-cyan-600'
                  
                  return (
                    <tr
                      key={student.id}
                      className="group hover:bg-slate-50/50 transition-all duration-300"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center text-[13px] font-extrabold shadow-inner transform transition-transform group-hover:scale-105', avatarColorClass)}>
                            {initials}
                          </div>
                          <div>
                            <p className="text-[15px] font-bold text-slate-900 group-hover:text-primary transition-colors">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="text-[12px] font-bold text-slate-400 md:hidden mt-0.5">{student.class.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 hidden md:table-cell">
                        <span className="inline-flex items-center px-3 py-1 bg-slate-100 rounded-full text-[12px] font-bold text-slate-600">
                           {student.class.name}
                        </span>
                      </td>
                      <td className="px-6 py-5 hidden lg:table-cell">
                        <p className="text-[14px] font-bold text-slate-800 tracking-tight">{student.parentName}</p>
                        <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase">{student.parentPhone}</p>
                      </td>
                      <td className="px-6 py-5 hidden md:table-cell">
                        <span className="text-[14px] font-extrabold text-slate-900 tracking-tight">{formatCurrency(student.monthlyFee)}</span>
                      </td>
                      <td className="px-6 py-5 text-center">
                        {currentPayment ? (
                          <div className={cn('inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-bold border', STATUS_COLORS[currentPayment.status])}>
                             <span className={cn('w-2 h-2 rounded-full mr-2', 
                               String(currentPayment.status) === 'PAID' ? 'bg-emerald-500' : 
                               String(currentPayment.status) === 'PARTIAL' ? 'bg-amber-400' : 
                               String(currentPayment.status) === 'LATE' ? 'bg-red-500' : 'bg-slate-400'
                             )} />
                             {STATUS_LABELS[currentPayment.status]}
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-400 border border-transparent">
                            En attente
                          </span>
                        )}
                      </td>
                      <td className="px-8 py-5">
                        <Link href={`/students/${student.id}`} className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-50 text-slate-300 hover:bg-primary/10 hover:text-primary transition-all duration-300 transform group-hover:translate-x-1">
                          <ChevronRight className="h-5 w-5" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination / Footer */}
      {filtered.length > 0 && (
        <div className="flex items-center justify-between px-10 py-6 bg-white/40 backdrop-blur-sm rounded-[2rem] border border-slate-200/50">
          <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">
             Détail : {filtered.length} profil{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
          </p>
          <div className="flex gap-2">
            {/* Pagination buttons could go here */}
          </div>
        </div>
      )}
    </div>
  )
}
