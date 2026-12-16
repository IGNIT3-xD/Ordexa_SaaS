"use client"

import { useMemo, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { MessageCircle, Search, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
    useMessengerContacts,
    useSendOrderLink,
    type MessengerContact,
} from "@/hooks/useMessenger"
import { getApiErrorMessage } from "@/lib/api-error"

export function SendOrderLinkDialog({
    formId,
    businessId,
    trigger,
}: {
    formId: string
    businessId?: string
    trigger: React.ReactNode
}) {
    const t = useTranslations("Settings")
    const locale = useLocale()
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState("")

    const contactsQuery = useMessengerContacts(businessId, open)
    const sendLink = useSendOrderLink(businessId)

    const contacts = contactsQuery.data ?? []
    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()
        if (!query) return contacts
        return contacts.filter(
            (contact) =>
                (contact.name ?? "").toLowerCase().includes(query) ||
                contact.psid.includes(query)
        )
    }, [contacts, search])

    const displayName = (contact: MessengerContact) =>
        contact.name?.trim() || t("messengerUnknownCustomer")

    const handleSend = async (contact: MessengerContact) => {
        try {
            await sendLink.mutateAsync({ formId, psid: contact.psid, locale })
            toast.success(t("messengerLinkSent", { name: displayName(contact) }))
            setOpen(false)
            setSearch("")
        } catch (error) {
            toast.error(getApiErrorMessage(error, t("messengerSendFailed")))
        }
    }

    const sendingPsid = sendLink.isPending ? sendLink.variables?.psid : undefined

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next)
                if (!next) setSearch("")
            }}
        >
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("messengerDialogTitle")}</DialogTitle>
                    <DialogDescription>{t("messengerDialogDesc")}</DialogDescription>
                </DialogHeader>

                <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t("messengerSearchPlaceholder")}
                        className="rounded-xl border border-black/15 pl-9 dark:border-white/15"
                    />
                </div>

                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                    {contactsQuery.isLoading ? (
                        Array.from({ length: 3 }).map((_, index) => (
                            <Skeleton key={index} className="h-14 w-full rounded-xl" />
                        ))
                    ) : contactsQuery.isError ? (
                        <div className="space-y-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-center">
                            <p className="text-sm text-destructive">{t("messengerLoadError")}</p>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => void contactsQuery.refetch()}
                            >
                                {t("messengerRetry")}
                            </Button>
                        </div>
                    ) : contacts.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-black/15 p-6 text-center dark:border-white/15">
                            <MessageCircle className="size-6 text-muted-foreground" />
                            <p className="text-sm font-medium">{t("messengerNoContacts")}</p>
                            <p className="text-xs text-muted-foreground">
                                {t("messengerNoContactsDesc")}
                            </p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-black/15 p-4 text-center text-sm text-muted-foreground dark:border-white/15">
                            {t("messengerNoMatch")}
                        </p>
                    ) : (
                        filtered.map((contact) => {
                            const sending = sendingPsid === contact.psid
                            return (
                                <button
                                    key={contact.id}
                                    type="button"
                                    disabled={sendLink.isPending}
                                    onClick={() => void handleSend(contact)}
                                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-black/10 px-3 py-2.5 text-left transition-colors hover:bg-muted/60 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">
                                            {displayName(contact)}
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {contact.lastMessage || contact.psid}
                                        </p>
                                    </div>
                                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-orange-600 dark:text-orange-400">
                                        <Send className="size-3.5" />
                                        {sending
                                            ? t("messengerSending")
                                            : t("messengerSendLink")}
                                    </span>
                                </button>
                            )
                        })
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
