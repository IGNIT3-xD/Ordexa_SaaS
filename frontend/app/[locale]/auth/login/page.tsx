import { LoginForm } from "@/components/auth/LoginForm"

export default function LoginPage() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-transparent p-6 md:p-10">
            <div className="w-full max-w-4xl">
                <LoginForm />
            </div>
        </div>
    )
}
