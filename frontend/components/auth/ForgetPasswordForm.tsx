"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { isAxiosError } from "axios";
import { useForm } from "@tanstack/react-form";
import { useTranslations } from "next-intl";
import { z } from "zod";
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
import { useForgotPassword } from "@/hooks/useAuthMutations";
import { forgotPasswordSchema } from "@/schema/auth/auth.schema";

const getFieldError = (errors: unknown[]): string | undefined => {
    const first = errors?.[0];
    if (!first) return undefined;
    if (typeof first === "string") return first;
    if (typeof first === "object" && first !== null && "message" in first) {
        return (first as { message: string }).message;
    }
    return undefined;
};

export function ForgetPasswordForm({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const t = useTranslations("ForgetPassword");
    const forgot = useForgotPassword();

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
            email: "",
        },
        validators: {
            onSubmit: ({ value }) => {
                const result = forgotPasswordSchema.safeParse(value);

                if (!result.success) {
                    const fieldErrors: Record<string, string> = {};
                    for (const issue of result.error.issues) {
                        const field = issue.path[0] as string;
                        if (field && !fieldErrors[field])
                            fieldErrors[field] = issue.message;
                    }
                    return { fields: fieldErrors };
                }
                return undefined;
            },
        },
        onSubmit: async ({ value }) => {
            try {
                await forgot.mutateAsync(value);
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

                            {/* Email */}
                            <form.Field
                                name="email"
                                validators={{
                                    onBlur: ({ value }) => {
                                        const result = z.email().safeParse(value);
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
                                                {t("email")}
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="email"
                                                autoComplete="email"
                                                placeholder={t("emailPlaceholder")}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => {
                                                    forgot.reset();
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
                            {forgot.isError && (
                                <p
                                    role="alert"
                                    className="text-sm text-destructive text-center"
                                >
                                    {getApiErrorMessage(forgot.error)}
                                </p>
                            )}

                            {/* Submit */}
                            <Field>
                                <PrimaryButton
                                    type="submit"
                                    btnText={
                                        forgot.isPending ? t("sending") : t("submitBtn")
                                    }
                                    isDisable={forgot.isPending}
                                    className="w-full *:w-full"
                                />
                            </Field>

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
