"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Plus, Trash2 } from "lucide-react"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { InviteMemberSheet } from "@/components/dashboard/businesses/InviteMemberSheet"
import {
    useMemberList,
    useRemoveMember,
    useUpdateMemberRole,
    type BusinessMember,
} from "@/hooks/useBusinessMutations"

function MemberRow({
    member,
    canManage,
    businessId,
}: {
    member: BusinessMember
    canManage: boolean
    businessId?: string
}) {
    const t = useTranslations("Businesses")
    const roleMutation = useUpdateMemberRole(member.id, businessId)
    const removeMutation = useRemoveMember(member.id, businessId)
    const isOwner = member.role === "OWNER"
    const [confirmOpen, setConfirmOpen] = useState(false)
    const name = member.user.name ?? member.user.email

    const handleRemove = async (event: React.MouseEvent) => {
        event.preventDefault()

        try {
            await removeMutation.mutateAsync()
            setConfirmOpen(false)
        } catch {
            // handled globally
        }
    }

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                        <AvatarImage src={member.user.profilePic ?? undefined} alt={name} />
                        <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <p className="truncate font-medium">{name}</p>
                        <p className="truncate text-xs text-muted-foreground">{member.user.email}</p>
                    </div>
                </div>
            </TableCell>
            <TableCell>
                {isOwner || !canManage ? (
                    <span className="text-sm capitalize">
                        {t(member.role.toLowerCase() as "owner" | "manager" | "staff")}
                    </span>
                ) : (
                    <select
                        value={member.role}
                        disabled={roleMutation.isPending}
                        onChange={(e) =>
                            roleMutation.mutate(e.target.value as "MANAGER" | "STAFF")
                        }
                        className="h-8 rounded-full border border-black/15 bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-white/15 dark:bg-input/30"
                    >
                        <option value="STAFF">{t("staff")}</option>
                        <option value="MANAGER">{t("manager")}</option>
                    </select>
                )}
            </TableCell>
            <TableCell className="text-right">
                {isOwner || !canManage ? null : (
                    <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                        <AlertDialogTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={t("remove")}
                                disabled={removeMutation.isPending}
                            >
                                <Trash2 className="size-4 text-destructive" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>{t("removeTitle")}</AlertDialogTitle>
                                <AlertDialogDescription>
                                    {t("removeConfirm", { name })}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                                <AlertDialogAction
                                    variant="destructive"
                                    disabled={removeMutation.isPending}
                                    onClick={handleRemove}
                                >
                                    {removeMutation.isPending ? t("deleting") : t("remove")}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
            </TableCell>
        </TableRow>
    )
}

export function MembersTable({
    canManage,
    canInvite = canManage,
    businessId,
}: {
    canManage: boolean
    canInvite?: boolean
    businessId?: string
}) {
    const t = useTranslations("Businesses")
    const { data, isLoading, isError } = useMemberList(businessId)
    const members = data ?? []

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold">{t("membersTitle")}</h2>
                    <p className="text-sm text-muted-foreground">{t("membersDesc")}</p>
                </div>
                {canInvite ? (
                    <InviteMemberSheet
                        businessId={businessId}
                        trigger={
                            <Button className="bg-orange-500">
                                <Plus className="size-4" />
                                {t("invite")}
                            </Button>
                        }
                    />
                ) : null}
            </div>

            {isLoading ? (
                <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <Skeleton key={index} className="h-14 w-full rounded-2xl" />
                    ))}
                </div>
            ) : isError ? (
                <p className="text-sm text-destructive">{t("notFoundDesc")}</p>
            ) : members.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-black/15 p-8 text-center dark:border-white/15">
                    <p className="font-medium">{t("noMembers")}</p>
                    <p className="text-sm text-muted-foreground">{t("noMembersDesc")}</p>
                </div>
            ) : (
                <div className="rounded-2xl border border-black/10 dark:border-white/10">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t("member")}</TableHead>
                                <TableHead>{t("role")}</TableHead>
                                <TableHead className="text-right">{t("colActions")}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {members.map((member) => (
                                <MemberRow
                                    key={member.id}
                                    member={member}
                                    canManage={canManage}
                                    businessId={businessId}
                                />
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </section>
    )
}
