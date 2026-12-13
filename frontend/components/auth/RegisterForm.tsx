"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { isAxiosError } from "axios";
import { useForm } from "@tanstack/react-form";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import PrimaryButton from "../shared/PrimaryButton";
import { useRegister } from "@/hooks/useAuthMutations";
import { registerSchema } from "@/schema/auth/auth.schema";
import Image from 'next/image'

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

export function RegisterForm({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const t = useTranslations("Register");
    const register = useRegister();
    const [profilePic, setProfilePic] = useState<File | null>(null);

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
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },

        validators: {
            onSubmit: ({ value }) => {
                const fieldErrors: Record<string, string> = {};

                // Validate with Zod v4 using
                const result = registerSchema.safeParse(value);
                if (!result.success) {
                    for (const issue of result.error.issues) {
                        const field = issue.path[0] as string;
                        if (field && !fieldErrors[field]) {
                            fieldErrors[field] = issue.message;
                        }
                    }
                }

                // Cross-field validation
                if (value.password !== value.confirmPassword) {
                    fieldErrors.confirmPassword = t("errorPasswordMismatch");
                }

                //  Only return errors if there are any
                if (Object.keys(fieldErrors).length > 0) {
                    return { fields: fieldErrors };
                }
                return undefined;
            },
        },

        onSubmit: async ({ value }) => {
            try {
                const formData = new FormData();
                formData.append("name", value.name);
                formData.append("email", value.email);
                formData.append("password", value.password);
                if (profilePic) formData.append("profilePic", profilePic);

                await register.mutateAsync(formData);
            } catch {
                // Error is displayed via register.isError
            }
        },
    });

    return (
        <div className={cn("flex flex-col gap-6 mt-10 md:mt-0", className)} {...props}>
            <Card className="overflow-hidden p-0 bg-white/40 dark:bg-black/40 backdrop-blur-xl border-black/5 dark:border-white/10">
                <CardContent className="grid p-0 md:grid-cols-2 md:items-center md:justify-center">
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
                                <h1 className="text-2xl font-raleway font-medium">{t("title")}</h1>
                                <p className="text-balance text-muted-foreground text-sm">{t("desc")}</p>
                            </div>

                            {/* Name */}
                            <form.Field
                                name="name"
                                validators={{
                                    onBlur: ({ value }) => {
                                        if (!value || value.length < 4) return "Name must be at least 4 characters";
                                        return undefined;
                                    },
                                }}
                            >
                                {(field) => {
                                    const error = getFieldError(field.state.meta.errors);
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>{t("name")}</FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="text"
                                                placeholder={t("namePlaceholder")}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => {
                                                    register.reset();
                                                    field.handleChange(e.target.value);
                                                }}
                                                aria-invalid={!!error}
                                                className="border border-black/15 dark:border-white/15 rounded-full"
                                            />
                                            {error && <p className="text-sm text-destructive">{error}</p>}
                                        </Field>
                                    );
                                }}
                            </form.Field>

                            {/* Email */}
                            <form.Field
                                name="email"
                                validators={{
                                    onBlur: ({ value }) => {
                                        const result = z.email().safeParse(value);
                                        if (!result.success) return result.error.issues[0]?.message;
                                        return undefined;
                                    },
                                }}
                            >
                                {(field) => {
                                    const error = getFieldError(field.state.meta.errors);
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>{t("email")}</FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="email"
                                                placeholder={t("emailPlaceholder")}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => {
                                                    register.reset();
                                                    field.handleChange(e.target.value);
                                                }}
                                                aria-invalid={!!error}
                                                className="border border-black/15 dark:border-white/15 rounded-full"
                                            />
                                            {error && <p className="text-sm text-destructive">{error}</p>}
                                        </Field>
                                    );
                                }}
                            </form.Field>

                            {/* Password */}
                            <form.Field
                                name="password"
                                validators={{
                                    onBlur: ({ value }) => {
                                        const result = registerSchema.shape.password.safeParse(value);
                                        if (!result.success) return result.error.issues[0]?.message;
                                        return undefined;
                                    },
                                }}
                            >
                                {(field) => {
                                    const error = getFieldError(field.state.meta.errors);
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>{t("password")}</FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="password"
                                                placeholder={t("passwordPlaceholder")}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => {
                                                    register.reset();
                                                    field.handleChange(e.target.value);
                                                }}
                                                aria-invalid={!!error}
                                                className="border border-black/15 dark:border-white/15 rounded-full"
                                            />
                                            {error && <p className="text-sm text-destructive">{error}</p>}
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
                                            <FieldLabel htmlFor={field.name}>{t("confirmPassword")}</FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="password"
                                                placeholder={t("confirmPasswordPlaceholder")}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => {
                                                    register.reset();
                                                    field.handleChange(e.target.value);
                                                }}
                                                aria-invalid={!!error}
                                                className="border border-black/15 dark:border-white/15 rounded-full"
                                            />
                                            {error && <p className="text-sm text-destructive">{error}</p>}
                                        </Field>
                                    );
                                }}
                            </form.Field>

                            {/* Profile Picture */}
                            <Field>
                                <FieldLabel htmlFor="profilePic">{t("profilePic")}</FieldLabel>
                                <Input
                                    id="profilePic"
                                    type="file"
                                    accept="image/jpeg, image/png, image/webp"
                                    onChange={(e) => setProfilePic(e.target.files?.[0] || null)}
                                    className="border border-black/15 dark:border-white/15 rounded-full cursor-pointer file:text-orange-500 file:bg-transparent file:border-0 file:font-medium text-sm"
                                />
                                <FieldDescription>{t("profilePicHelp")}</FieldDescription>
                            </Field>

                            {/* API Error */}
                            {register.isError && (
                                <p role="alert" className="text-sm text-destructive text-center">
                                    {getApiErrorMessage(register.error)}
                                </p>
                            )}

                            {/* Submit */}
                            <Field>
                                <PrimaryButton
                                    type="submit"
                                    btnText={register.isPending ? "Creating..." : t("registerBtn")}
                                    isDisable={register.isPending}
                                    className="w-full *:w-full"
                                />
                            </Field>

                            <FieldSeparator className="*:bg-transparent">
                                <span className="text-xs text-muted-foreground uppercase">or</span>
                            </FieldSeparator>

                            <Field className="grid grid-cols-2 gap-4">
                                {/* ... your social buttons (unchanged) ... */}
                            </Field>

                            <FieldDescription className="text-center text-sm">
                                {t("alreadyHaveAccount")}{" "}
                                <Link href="/auth/login" className="font-semibold text-orange-500 hover:underline">
                                    {t("loginBtn")}
                                </Link>
                            </FieldDescription>
                        </FieldGroup>
                    </form>

                    <div className="relative hidden md:block">
                        <Image
                            src="/OpenShop.svg"
                            alt="Store opening animation"
                            width={400}
                            height={300}
                            className="w-full max-w-md h-auto object-contain"
                            priority
                        />
                    </div>
                </CardContent>
            </Card>

            <FieldDescription className="px-6 text-center text-xs">
                {t("termsAgree")}{" "}
                <Link href="/terms" className="underline hover:text-orange-500">{t("termsLink")}</Link>{" "}
                {t("and")}{" "}
                <Link href="/privacy" className="underline hover:text-orange-500">{t("privacyLink")}</Link>.
            </FieldDescription>
        </div>
    );
}