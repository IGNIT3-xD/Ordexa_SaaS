"use client"

import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { ArrowUpRight, MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { type Business } from "@/hooks/useBusinessMutations"

const roleLabels: Record<string, string> = {
    OWNER: "Owner",
    MANAGER: "Manager",
    STAFF: "Staff",
}

const formatDate = (value: string) =>
    new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(value))

export function BusinessesTable({
    businesses,
    onEdit,
    onDelete,
}: {
    businesses: Business[]
    onEdit: (business: Business) => void
    onDelete: (business: Business) => void
}) {
    const t = useTranslations("Businesses")

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("colBusiness")}</TableHead>
                        <TableHead>{t("colStatus")}</TableHead>
                        <TableHead>{t("colRole")}</TableHead>
                        <TableHead>{t("colCurrency")}</TableHead>
                        <TableHead className="hidden md:table-cell">{t("colCreated")}</TableHead>
                        <TableHead className="text-right">{t("colActions")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {businesses.map((business) => {
                        const isActive = business.status.toUpperCase() === "ACTIVE"
                        return (
                            <TableRow key={business.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                                            {business.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">{business.name}</p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                /{business.slug}
                                            </p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <span
                                        className={
                                            isActive
                                                ? "inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-600 dark:text-emerald-400"
                                                : "inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium capitalize text-amber-600 dark:text-amber-400"
                                        }
                                    >
                                        {business.status.toLowerCase()}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <span className="text-sm capitalize">
                                        {roleLabels[business.role] ?? business.role.toLowerCase()}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <span className="text-sm">{business.currency}</span>
                                </TableCell>
                                <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                                    {formatDate(business.createdAt)}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                                            <Link href={`/dashboard/${business.id}`}>
                                                {t("open")}
                                                <ArrowUpRight className="size-4" />
                                            </Link>
                                        </Button>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" aria-label={t("colActions")}>
                                                    <MoreHorizontal className="size-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/dashboard/${business.id}`}>
                                                        <ArrowUpRight className="size-4" />
                                                        {t("open")}
                                                    </Link>
                                                </DropdownMenuItem>
                                                {business.role !== "STAFF" ? (
                                                    <DropdownMenuItem onSelect={() => onEdit(business)}>
                                                        <Pencil className="size-4" />
                                                        {t("edit")}
                                                    </DropdownMenuItem>
                                                ) : null}
                                                {business.role === "OWNER" ? (
                                                    <>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            variant="destructive"
                                                            onSelect={() => onDelete(business)}
                                                        >
                                                            <Trash2 className="size-4" />
                                                            {t("delete")}
                                                        </DropdownMenuItem>
                                                    </>
                                                ) : null}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
