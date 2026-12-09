"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { isAxiosError } from "axios";
import { useForm } from "@tanstack/react-form";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import PrimaryButton from "../shared/PrimaryButton";
import { useResetPassword } from "@/hooks/useAuthMutations";
import { resetPasswordSchema } from "@/schema/auth/auth.schema";

// Helper for TanStack Form v1 / Zod v4 error extraction
const getFieldError = (errors: unknown[]): string | undefined => {
    const first = errors?.[0];
    if (!first) return undefined;
    if (typeof first === "string") return first;
    if (typeof first === "object" && first !== null && "message" in first) {
        return (first as { message: string }).message;
    }
    return undefined;
};

export function ResetPasswordForm({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const t = useTranslations("ResetPassword");
    const reset = useResetPassword();

    const getApiErrorMessage = (error: unknown) => {
        if (isAxiosError(error)) {
            const message = error.response?.data?.message;
            if (Array.isArray(message)) return message.join(", ");
            if (typeof message === "string") return message;
        }
        return "Something went wrong. Please try again.";
    };

    const form = useForm({
        defaultValues: {
            newPassword: "",
            confirmPassword: "",
        },
        validators: {
            onSubmit: ({ value }) => {
                const result = resetPasswordSchema.safeParse({
                    newPassword: value.newPassword,
                });

                const fieldErrors: Record<string, string> = {};

                if (!result.success) {
                    for (const issue of result.error.issues) {
                        const field = (issue.path[0] as string) ?? "newPassword";
                        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
                    }
                }

                if (value.newPassword !== value.confirmPassword) {
                    fieldErrors.confirmPassword = t("passwordMismatch");
                }

                if (Object.keys(fieldErrors).length > 0) {
                    return { fields: fieldErrors };
                }
                return undefined;
            },
        },
        onSubmit: async ({ value }) => {
            try {
                await reset.mutateAsync({ newPassword: value.newPassword });
            } catch {
                // Handled by mutation
            }
        },
    });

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
                                    {t("desc")}
                                </p>
                            </div>

                            {/* New Password */}
                            <form.Field
                                name="newPassword"
                                validators={{
                                    onBlur: ({ value }) => {
                                        const result =
                                            resetPasswordSchema.shape.newPassword.safeParse(
                                                value
                                            );
                                        if (!result.success)
                                            return result.error.issues[0]?.message;
                                        return undefined;
                                    },
                                }}
                            >
                                {(field) => {
                                    const error = getFieldError(field.state.meta.errors);
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                {t("newPassword")}
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="password"
                                                autoComplete="new-password"
                                                placeholder={t("newPasswordPlaceholder")}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => {
                                                    reset.reset();
                                                    field.handleChange(e.target.value);
                                                }}
                                                aria-invalid={!!error}
                                                className="border border-black/15 dark:border-white/15 rounded-full"
                                            />
                                            {error && (
                                                <p className="text-sm text-destructive">
                                                    {error}
                                                </p>
                                            )}
                                        </Field>
                                    );
                                }}
                            </form.Field>

                            {/* Confirm Password */}
                            <form.Field name="confirmPassword">
                                {(field) => {
                                    const error = getFieldError(field.state.meta.errors);
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                {t("confirmPassword")}
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="password"
                                                autoComplete="new-password"
                                                placeholder={t("confirmPasswordPlaceholder")}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => {
                                                    reset.reset();
                                                    field.handleChange(e.target.value);
                                                }}
                                                aria-invalid={!!error}
                                                className="border border-black/15 dark:border-white/15 rounded-full"
                                            />
                                            {error && (
                                                <p className="text-sm text-destructive">
                                                    {error}
                                                </p>
                                            )}
                                        </Field>
                                    );
                                }}
                            </form.Field>

                            {/* API Error */}
                            {reset.isError && (
                                <p
                                    role="alert"
                                    className="text-sm text-destructive text-center"
                                >
                                    {getApiErrorMessage(reset.error)}
                                </p>
                            )}

                            {/* Submit */}
                            <Field>
                                <PrimaryButton
                                    type="submit"
                                    btnText={reset.isPending ? t("resetting") : t("submitBtn")}
                                    isDisable={reset.isPending}
                                    className="w-full *:w-full"
                                />
                            </Field>

                            {/* Back to Login */}
                            <FieldDescription className="text-center mt-2">
                                <Link
                                    href="/auth/login"
                                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-orange-500 transition-colors"
                                >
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
