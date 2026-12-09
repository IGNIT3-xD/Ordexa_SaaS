"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { isAxiosError } from "axios";
import { useForm } from "@tanstack/react-form";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import PrimaryButton from "../shared/PrimaryButton";
import { useVerifyEmail } from "@/hooks/useAuthMutations";
import { verifyEmailSchema } from "@/schema/auth/auth.schema";

// Helper for TanStack Form v1 / Zod v4 error extraction
const getFieldError = (errors: unknown[]): string | undefined => {
    const first = errors?.[0];
    if (!first)
        return undefined;
    if (typeof first === "string")
        return first;
    if (typeof first === "object" && first !== null && "message" in first) {
        return (first as { message: string }).message;
    }
    return undefined;
};

export function VerifyEmailForm({ className, ...props }: React.ComponentProps<"div">) {
    const t = useTranslations("VerifyEmail");
    const searchParams = useSearchParams();
    const router = useRouter();

    const email = searchParams.get("email");

    const verify = useVerifyEmail();

    // Cooldown state for resend button
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        // If no email in URL, redirect back to register
        if (!email) {
            router.push("/auth/register");
        }
    }, [email, router]);

    useEffect(() => {
        if (cooldown > 0) {
            const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [cooldown]);

    const getApiErrorMessage = (error: unknown) => {
        if (isAxiosError(error)) {
            const message = error.response?.data?.message;

            if (Array.isArray(message))
                return message.join(", ");

            if (typeof message === "string")
                return message;
        }
        return "Something went wrong. Please try again.";
    };

    const form = useForm({
        defaultValues: {
            code: "",
        },
        validators: {
            onSubmit: ({ value }) => {
                const result = verifyEmailSchema.safeParse({ email, code: value.code });

                if (!result.success) {
                    const fieldErrors: Record<string, string> = {};
                    for (const issue of result.error.issues) {
                        const field = issue.path[0] as string;
                        if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
                    }
                    return { fields: fieldErrors };
                }
                return undefined;
            },
        },
        onSubmit: async ({ value }) => {
            if (!email)
                return;
            try {
                await verify.mutateAsync({ email, code: value.code });
            } catch {
                // Handled by mutation
            }
        },
    });

    if (!email)
        return null;

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card className="overflow-hidden p-0 bg-white/40 dark:bg-black/40 backdrop-blur-xl border-black/5 dark:border-white/10">
                <CardContent className="p-0">
                    <form
                        className="p-6 md:p-8"
                        onSubmit={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            void form.handleSubmit();
                        }}
                    >
                        <FieldGroup>
                            <div className="flex flex-col items-center gap-2 text-center">
                                <h1 className="text-2xl font-raleway font-medium">
                                    {t("title")}
                                </h1>
                                <p className="text-balance text-muted-foreground text-sm">
                                    {t("desc")} <strong className="text-color">{email}</strong>
                                </p>
                            </div>

                            {/* 15-Minute Warning Banner */}
                            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-sm mt-2">
                                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-amber-600 dark:text-amber-400 mb-1">
                                        {t("warningTitle")}
                                    </p>
                                    <p className="text-amber-700 dark:text-amber-300/80 leading-relaxed">
                                        {t("warning")}
                                    </p>
                                </div>
                            </div>

                            {/* OTP Code Input */}
                            <form.Field name="code">
                                {(field) => {
                                    const error = getFieldError(field.state.meta.errors);
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name} className="text-center w-full block">
                                                {t("codeLabel")}
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="text"
                                                inputMode="numeric"
                                                placeholder={t("codePlaceholder")}
                                                maxLength={6}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => {
                                                    verify.reset();
                                                    // Only allow digits
                                                    const val = e.target.value.replace(/\D/g, "");
                                                    field.handleChange(val);
                                                }}
                                                aria-invalid={!!error}
                                                className="text-center text-3xl tracking-[0.5em] font-mono h-16 border border-black/15 dark:border-white/15 rounded-2xl bg-black/5 dark:bg-white/5 focus-visible:ring-orange-500"
                                            />
                                            {error && (
                                                <p className="text-sm text-destructive text-center">{error}</p>
                                            )}
                                        </Field>
                                    );
                                }}
                            </form.Field>

                            {/* API Error */}
                            {verify.isError && (
                                <p role="alert" className="text-sm text-destructive text-center">
                                    {getApiErrorMessage(verify.error)}
                                </p>
                            )}

                            {/* Submit Button */}
                            <Field>
                                <PrimaryButton
                                    type="submit"
                                    btnText={verify.isPending ? t("verifying") : t("verifyBtn")}
                                    isDisable={verify.isPending}
                                    className="w-full *:w-full"
                                />
                            </Field>

                            {/* Resend Code */}
                            <div className="flex items-center justify-center gap-2 text-sm mt-2">
                                <span className="text-muted-foreground">{t("resendText")}</span>
                                <button
                                    type="button"
                                    className="font-semibold text-orange-500 hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
                                >
                                    {t("resendBtn")}
                                </button>
                            </div>

                            {/* Back to Login */}
                            <FieldDescription className="text-center mt-4">
                                <Link href="/auth/login" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-orange-500 transition-colors">
                                    <ArrowLeft className="w-3 h-3" />
                                    {t("backToLogin")}
                                </Link>
                            </FieldDescription>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}