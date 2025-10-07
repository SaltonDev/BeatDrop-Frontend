import { ForgotPasswordForm } from "@/components/forgot-password-form"

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,200,220,0.05),transparent_50%)]" />

      <div className="w-full max-w-md relative z-10">
        <ForgotPasswordForm />
      </div>
    </div>
  )
}
