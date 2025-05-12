import { LoginForm } from "@/components/auth/login-form"
import { AuthLayout } from "@/components/auth/auth-layout"

export default function LoginPage() {
  return (
    <AuthLayout title="Welcome back" description="Log in to your account to continue">
      <LoginForm />
    </AuthLayout>
  )
}
