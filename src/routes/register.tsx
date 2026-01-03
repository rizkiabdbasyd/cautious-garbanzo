import { Navigation } from '@/components/navigation'
import { RegisterForm } from '@/components/auth/register-form'

export function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navigation />
      <div className="flex-1 flex items-center justify-center py-12 px-4">
        <RegisterForm />
      </div>
    </div>
  )
}
