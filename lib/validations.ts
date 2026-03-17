import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Mot de passe trop court'),
})

export const registerSchema = z.object({
  schoolName: z.string().min(2, 'Nom de l\'école requis'),
  name: z.string().min(2, 'Nom requis'),
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Minimum 8 caractères'),
  phone: z.string().optional(),
})

export const studentSchema = z.object({
  firstName: z.string().min(2, 'Prénom requis'),
  lastName: z.string().min(2, 'Nom requis'),
  classId: z.string().min(1, 'Classe requise'),
  parentName: z.string().min(2, 'Nom du parent requis'),
  parentPhone: z.string().min(8, 'Téléphone requis'),
  monthlyFee: z.coerce.number().min(0, 'Frais invalides'),
  notes: z.string().optional(),
})

export const classSchema = z.object({
  name: z.string().min(1, 'Nom de classe requis'),
})

export const paymentSchema = z.object({
  studentId: z.string().min(1, 'Élève requis'),
  amount: z.coerce.number().min(0, 'Montant invalide'),
  month: z.coerce.number().min(1).max(12),
  year: z.coerce.number().min(2020).max(2100),
  paymentMethod: z.enum(['CASH', 'BANK_TRANSFER', 'CHECK', 'MOBILE_PAYMENT']).default('CASH'),
  notes: z.string().optional(),
})

export const updatePaymentSchema = z.object({
  amount: z.coerce.number().min(0, 'Montant invalide'),
  month: z.coerce.number().min(1).max(12),
  year: z.coerce.number().min(2020).max(2100),
  paymentMethod: z.enum(['CASH', 'BANK_TRANSFER', 'CHECK', 'MOBILE_PAYMENT']),
  notes: z.string().optional(),
  // status omitted — calculated server-side from amount vs student.monthlyFee
})

export const studentStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'GRADUATED', 'LEFT_SCHOOL']),
})

export const reminderSchema = z.object({
  studentId: z.string().min(1),
  message: z.string().min(1, 'Message requis'),
})

export const settingsSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  defaultMonthlyFee: z.coerce.number().min(0),
  reminderTemplate: z.string().min(10, 'Template requis'),
})
