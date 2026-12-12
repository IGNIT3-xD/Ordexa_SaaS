"use client"

import { useState } from "react"
import { isAxiosError } from "axios"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useSendInvitaion } from "@/hooks/useBusinessMutations"
import { inviteUserSchema } from "@/schema/business/business.schema"

export function InviteMemberSheet({
    trigger,
    businessId,
}: {
    trigger: React.ReactNode
    businessId?: string
}) {
    const t = useTranslations("Businesses")
    const invite = useSendInvitaion(businessId)

    const [open, setOpen] = useState(false)
    const [email, setEmail] = useState("")
    const [role, setRole] = useState<"MANAGER" | "STAFF">("STAFF")
    const [errors, setErrors] = useState<Record<string, string>>({})

    const reset = () => {
        setEmail("")
        setRole("STAFF")
        setErrors({})
        invite.reset()
    }

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const result = inviteUserSchema.shape.body.safeParse({ email: email.trim(), role })
        if (!result.success) {
            const next: Record<string, string> = {}
            for (const issue of result.error.issues) {
                const field = issue.path[0] as string
                if (field && !next[field]) next[field] = issue.message
            }
            setErrors(next)
            return
        }

        setErrors({})

        try {
            await invite.mutateAsync({ email: email.trim(), role })
            reset()
            setOpen(false)
        } catch {
            // handled by mutation state
        }
    }

    const apiMessage = (() => {
        if (!isAxiosError(invite.error)) {
            return invite.error instanceof Error ? invite.error.message : null
        }
        const message = invite.error.response?.data?.message
        if (Array.isArray(message)) return message.join(", ")
        return typeof message === "string" ? message : null
    })()

    return (
        <Sheet
            open={open}
            onOpenChange={(value) => {
                setOpen(value)
                if (!value) reset()
            }}
        >
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent side="right" className="data-[side=top]:max-h-[85vh]">
                <SheetHeader>
                    <SheetTitle>{t("inviteTitle")}</SheetTitle>
                    <SheetDescription>{t("inviteDesc")}</SheetDescription>
                </SheetHeader>
                <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
                    <div className="no-scrollbar overflow-y-auto px-4">
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="invite-email">{t("email")}</FieldLabel>
                                <Input
                                    id="invite-email"
                                    name="email"
                                    type="email"
                                    placeholder={t("emailPlaceholder")}
                                    value={email}
                                    onChange={(e) => {
                                        invite.reset()
                                        setErrors((prev) => ({ ...prev, email: "" }))
                                        setEmail(e.target.value)
                                    }}
                                    aria-invalid={!!errors.email}
                                    className="rounded-full border border-black/15 dark:border-white/15"
                                />
                                {errors.email ? (
                                    <p className="text-sm text-destructive">{errors.email}</p>
                                ) : null}
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="invite-role">{t("role")}</FieldLabel>
                                <select
                                    id="invite-role"
                                    name="role"
                                    value={role}
                                    onChange={(e) => {
                                        invite.reset()
                                        setRole(e.target.value as "MANAGER" | "STAFF")
                                    }}
                                    className="h-9 w-full rounded-full border border-black/15 bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-white/15 dark:bg-input/30"
                                >
                                    <option value="STAFF">{t("staff")}</option>
                                    <option value="MANAGER">{t("manager")}</option>
                                </select>
                            </Field>

                            {invite.isError ? (
                                <p role="alert" className="text-sm text-destructive">
                                    {apiMessage}
                                </p>
                            ) : null}
                        </FieldGroup>
                    </div>
                    <SheetFooter>
                        <Button type="submit" disabled={invite.isPending}>
                            {invite.isPending ? t("sendingInvite") : t("sendInvite")}
                        </Button>
                        <SheetClose asChild>
                            <Button type="button" variant="outline">
                                {t("cancel")}
                            </Button>
                        </SheetClose>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    )
}
