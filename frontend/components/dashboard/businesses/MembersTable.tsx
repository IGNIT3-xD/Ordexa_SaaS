"use client"

import { useTranslations } from "next-intl"
import { Plus, Trash2 } from "lucide-react"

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

function MemberRow({ member, canManage }: { member: BusinessMember; canManage: boolean }) {
    const t = useTranslations("Businesses")
    const roleMutation = useUpdateMemberRole(member.id)
    const removeMutation = useRemoveMember(member.id)
    const isOwner = member.role === "OWNER"

    const handleRemove = async () => {
        const name = member.user.name ?? member.user.email
        if (!window.confirm(t("removeConfirm", { name }))) return
        try {
            await removeMutation.mutateAsync()
        } catch {
            // handled globally
        }
    }

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                        <AvatarImage src={member.user.profilePic ?? undefined} alt={member.user.name ?? ""} />
                        <AvatarFallback>
                            {(member.user.name ?? member.user.email).charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <p className="truncate font-medium">{member.user.name ?? member.user.email}</p>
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
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t("remove")}
                        disabled={removeMutation.isPending}
                        onClick={() => void handleRemove()}
                    >
                        <Trash2 className="size-4 text-destructive" />
                    </Button>
                )}
            </TableCell>
        </TableRow>
    )
}

export function MembersTable({
    canManage,
    businessId,
}: {
    canManage: boolean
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
                {canManage ? (
                    <InviteMemberSheet
                        trigger={
                            <Button>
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
                                <MemberRow key={member.id} member={member} canManage={canManage} />
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </section>
    )
}
