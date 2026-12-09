import { VerifyForgetPasswordForm } from "@/components/auth/VerifyForgetPasswordForm";

export default function VerifyResetPasswordCodePage() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-transparent p-6 md:p-10">
            <div className="w-full max-w-xl mt-10 md:mt-14">
                <VerifyForgetPasswordForm />
            </div>
        </div>
    )
}
