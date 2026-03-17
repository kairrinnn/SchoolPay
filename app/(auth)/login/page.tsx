import { LoginForm } from '@/components/forms/login-form'
import { GraduationCap } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left panel — dark brand */}
      <div className="hidden lg:flex w-[420px] bg-slate-950 flex-col justify-between p-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-white text-[13px]">SchoolPay</span>
        </div>
        <div>
          <p className="text-2xl font-semibold text-white leading-snug">
            Gérez les frais scolaires<br />
            <span className="text-slate-400">simplement et fiablement.</span>
          </p>
          <div className="mt-8 space-y-3">
            {['Suivi des paiements en temps réel', 'Exports Excel automatisés', 'Rappels WhatsApp intégrés'].map(f => (
              <div key={f} className="flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full bg-primary shrink-0" />
                <p className="text-[13px] text-slate-400">{f}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-slate-600">© 2025 SchoolPay</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-10 lg:hidden">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-slate-900 text-[13px]">SchoolPay</span>
          </div>

          <div className="mb-8">
            <h1 className="text-[22px] font-semibold text-slate-900 tracking-tight">Connexion</h1>
            <p className="text-[13px] text-slate-400 mt-1">Accédez à votre espace de gestion</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6">
            <LoginForm />
          </div>

          <p className="text-center text-[12px] text-slate-400 mt-5">
            Pas encore de compte ?{' '}
            <Link href="/register" className="text-primary font-medium hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
