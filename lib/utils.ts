import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const MONTHS_FR = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
]

export function formatMonth(month: number, year: number): string {
  return `${MONTHS_FR[month]} ${year}`
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: 'MAD',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('fr-MA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export const STATUS_LABELS: Record<string, string> = {
  PAID: 'Payé',
  PENDING: 'En attente',
  LATE: 'En retard',
  PARTIAL: 'Partiel',
}

export const STATUS_COLORS: Record<string, string> = {
  PAID: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
  PENDING: 'bg-amber-50 text-amber-700 border border-amber-200/80',
  LATE: 'bg-red-50 text-red-700 border border-red-200/80',
  PARTIAL: 'bg-orange-50 text-orange-700 border border-orange-200/80',
}

export const ROLE_LABELS = {
  DIRECTOR: 'Directeur',
  ADMIN: 'Administrateur',
  ACCOUNTANT: 'Comptable',
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: 'Espèces',
  BANK_TRANSFER: 'Virement bancaire',
  CHECK: 'Chèque',
  MOBILE_PAYMENT: 'Paiement mobile',
}

export const STUDENT_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  GRADUATED: 'Diplômé',
  LEFT_SCHOOL: 'Parti',
}

export const STUDENT_STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'text-green-700 bg-green-100',
  INACTIVE: 'text-gray-700 bg-gray-100',
  GRADUATED: 'text-blue-700 bg-blue-100',
  LEFT_SCHOOL: 'text-red-700 bg-red-100',
}

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  STUDENT_ADDED: 'Élève ajouté',
  STUDENT_EDITED: 'Élève modifié',
  STUDENT_DELETED: 'Élève supprimé',
  PAYMENT_RECORDED: 'Paiement enregistré',
  PAYMENT_EDITED: 'Paiement modifié',
  PAYMENT_DELETED: 'Paiement supprimé',
  REMINDER_SENT: 'Rappel envoyé',
  CLASS_EDITED: 'Classe modifiée',
  CLASS_DELETED: 'Classe supprimée',
}
