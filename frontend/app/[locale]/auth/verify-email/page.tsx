import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export default function VerifyEmailPage() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-transparent p-6 md:p-10">
            <div className="w-full max-w-2xl mt-10 md:mt-14">
                <VerifyEmailForm />
            </div>
        </div>
    )
}