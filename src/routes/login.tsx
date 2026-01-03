import { Navigation } from '@/components/navigation'
import { LoginForm } from '@/components/auth/login-form'

export function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navigation />
      <div className="flex-1 flex items-center justify-center py-12 px-4">
        <LoginForm />
      </div>
    </div>
  )
}
