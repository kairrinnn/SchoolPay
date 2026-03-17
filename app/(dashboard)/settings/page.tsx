import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { redirect } from 'next/navigation'
import { SettingsForm } from '@/components/forms/settings-form'
import { UsersManagement } from '@/components/forms/users-management'

export default async function SettingsPage() {
  const session = await auth()
  const role = (session?.user as any)?.role
  const schoolId = (session?.user as any)?.schoolId
  const currentUserId = session?.user?.id

  if (role !== 'DIRECTOR') redirect('/dashboard')

  const [school, users] = await Promise.all([
    prisma.school.findUnique({ where: { id: schoolId } }),
    prisma.user.findMany({
      where: { schoolId },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
  ])

  if (!school) redirect('/dashboard')

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
        <p className="text-sm text-gray-500 mt-1">Gérer les paramètres de votre école</p>
      </div>

      <div className="bg-white rounded-xl border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Informations de l'école</h2>
        <SettingsForm school={school} />
      </div>

      <div className="bg-white rounded-xl border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Gestion des utilisateurs</h2>
        <UsersManagement users={users} currentUserId={currentUserId!} />
      </div>
    </div>
  )
}
