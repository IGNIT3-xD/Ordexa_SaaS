"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import {
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Inbox,
    Search,
} from "lucide-react"
import { toast } from "sonner"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { OrderDetailDialog } from "@/components/dashboard/orders/OrderDetailDialog"
import { OrdersTable } from "@/components/dashboard/orders/OrdersTable"
import { SubmissionDetailDialog } from "@/components/dashboard/orders/SubmissionDetailDialog"
import { SubmissionsTable } from "@/components/dashboard/orders/SubmissionsTable"
import { useCurrentBusiness } from "@/hooks/useBusinessMutations"
import {
    useConvertSubmission,
    useOrders,
    useSubmissions,
    useUpdateOrderStatus,
    useUpdateSubmissionStatus,
    type Order,
    type OrderSubmission,
    type OrderSubmissionStatus,
    type PaginationMeta,
} from "@/hooks/useOrderSubmissions"
import { getApiErrorMessage } from "@/lib/api-error"
import { cn } from "@/lib/utils"

type View = "submissions" | "orders"
type SubmissionFilter = "ALL" | OrderSubmissionStatus
type OrderFilter = "ALL" | "PENDING_CONFIRMATION" | "CONFIRM" | "CANCELLED"

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const

const selectClass =
    "h-8 rounded-full border border-black/15 bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-white/15 dark:bg-input/30"

function getPageNumbers(page: number, totalPages: number): (number | "ellipsis")[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const pages = new Set<number>([1, 2, totalPages - 1, totalPages, page - 1, page, page + 1])
    const sorted = [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b)
    const result: (number | "ellipsis")[] = []

    sorted.forEach((value, index) => {
        if (index > 0) {
            const previous = sorted[index - 1]
            if (value - previous > 1) result.push("ellipsis")
        }
        result.push(value)
    })

    return result
}

function PaginationControls({
    meta,
    onPageChange,
    onLimitChange,
}: {
    meta: PaginationMeta
    onPageChange: (page: number) => void
    onLimitChange: (limit: number) => void
}) {
    const t = useTranslations("Orders")
    const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1
    const to = Math.min(meta.page * meta.limit, meta.total)
    const numbers = getPageNumbers(meta.page, meta.totalPages)

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
                {t("paginationShowing", { from, to, total: meta.total })}
            </p>
            <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    {t("pageSize")}
                    <select
                        value={meta.limit}
                        onChange={(event) => onLimitChange(Number(event.target.value))}
                        className={selectClass}
                        aria-label={t("pageSize")}
                    >
                        {PAGE_SIZE_OPTIONS.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </label>
                <Button
                    variant="outline"
                    size="icon"
                    disabled={meta.page <= 1}
                    onClick={() => onPageChange(meta.page - 1)}
                    aria-label={t("previous")}
                >
                    <ChevronLeft className="size-4" />
                </Button>
                {numbers.map((value, index) =>
                    value === "ellipsis" ? (
                        <span key={`ellipsis-${index}`} className="px-1 text-muted-foreground">
                            …
                        </span>
                    ) : (
                        <Button
                            key={value}
                            variant={value === meta.page ? "default" : "outline"}
                            size="icon"
                            className={value === meta.page ? "bg-orange-500" : undefined}
                            onClick={() => onPageChange(value)}
                            aria-label={t("pageNumber", { page: value })}
                            aria-current={value === meta.page ? "page" : undefined}
                        >
                            {value}
                        </Button>
                    )
                )}
                <Button
                    variant="outline"
                    size="icon"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => onPageChange(meta.page + 1)}
                    aria-label={t("next")}
                >
                    <ChevronRight className="size-4" />
                </Button>
            </div>
        </div>
    )
}

export default function OrdersSubmissionClient() {
    const t = useTranslations("Orders")
    const params = useParams()
    const businessId = params.businessId as string

    const { data: business } = useCurrentBusiness(businessId)
    const canManage = business?.role === "OWNER" || business?.role === "MANAGER"

    const [view, setView] = useState<View>("submissions")

    // Submissions filters
    const [submissionStatus, setSubmissionStatus] = useState<SubmissionFilter>("PENDING")
    const [submissionPage, setSubmissionPage] = useState(1)
    const [submissionLimit, setSubmissionLimit] = useState(10)

    // Orders filters
    const [orderStatus, setOrderStatus] = useState<OrderFilter>("ALL")
    const [orderSearchInput, setOrderSearchInput] = useState("")
    const [orderSearch, setOrderSearch] = useState("")
    const [orderPage, setOrderPage] = useState(1)
    const [orderLimit, setOrderLimit] = useState(10)

    useEffect(() => {
        const timer = setTimeout(() => setOrderSearch(orderSearchInput.trim()), 350)
        return () => clearTimeout(timer)
    }, [orderSearchInput])

    useEffect(() => {
        setSubmissionPage(1)
    }, [submissionStatus, submissionLimit])

    useEffect(() => {
        setOrderPage(1)
    }, [orderStatus, orderSearch, orderLimit])

    const submissionsQuery = useSubmissions(
        businessId,
        {
            status: submissionStatus === "ALL" ? undefined : submissionStatus,
            page: submissionPage,
            limit: submissionLimit,
        },
        view === "submissions"
    )
    const ordersQuery = useOrders(
        businessId,
        {
            status: orderStatus === "ALL" ? undefined : orderStatus,
            search: orderSearch || undefined,
            page: orderPage,
            limit: orderLimit,
        },
        view === "orders"
    )

    const submissions = submissionsQuery.data?.data ?? []
    const submissionMeta = submissionsQuery.data?.meta
    const orders = ordersQuery.data?.data ?? []
    const orderMeta = ordersQuery.data?.meta

    useEffect(() => {
        if (
            submissionMeta &&
            submissionMeta.totalPages > 0 &&
            submissionPage > submissionMeta.totalPages
        ) {
            setSubmissionPage(submissionMeta.totalPages)
        }
    }, [submissionMeta, submissionPage])

    useEffect(() => {
        if (orderMeta && orderMeta.totalPages > 0 && orderPage > orderMeta.totalPages) {
            setOrderPage(orderMeta.totalPages)
        }
    }, [orderMeta, orderPage])

    const convert = useConvertSubmission(businessId)
    const updateSubmissionStatus = useUpdateSubmissionStatus(businessId)
    const updateOrderStatus = useUpdateOrderStatus(businessId)

    const [detailSubmissionId, setDetailSubmissionId] = useState<string | null>(null)
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
    const [convertTarget, setConvertTarget] = useState<OrderSubmission | null>(null)
    const [rejectTarget, setRejectTarget] = useState<OrderSubmission | null>(null)
    const [pendingTarget, setPendingTarget] = useState<OrderSubmission | null>(null)
    const [orderStatusTarget, setOrderStatusTarget] = useState<{
        order: Order
        status: "CONFIRM" | "CANCELLED"
    } | null>(null)
    const [rejectionReason, setRejectionReason] = useState("")
    const [rejectionError, setRejectionError] = useState<string | null>(null)

    useEffect(() => {
        if (!rejectTarget) return
        setRejectionReason("")
        setRejectionError(null)
        updateSubmissionStatus.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rejectTarget])

    const openSubmission = (submission: OrderSubmission) => setDetailSubmissionId(submission.id)
    const requestConvert = (submission: OrderSubmission) => {
        setDetailSubmissionId(null)
        setConvertTarget(submission)
    }
    const requestReject = (submission: OrderSubmission) => {
        setDetailSubmissionId(null)
        setRejectTarget(submission)
    }
    const requestPending = (submission: OrderSubmission) => {
        setDetailSubmissionId(null)
        setPendingTarget(submission)
    }
    const requestOrderStatus = (order: Order, status: "CONFIRM" | "CANCELLED") => {
        setSelectedOrder(null)
        setOrderStatusTarget({ order, status })
    }

    const handleConvert = async (event: React.MouseEvent) => {
        event.preventDefault()
        if (!convertTarget) return
        try {
            await convert.mutateAsync(convertTarget.id)
            setConvertTarget(null)
        } catch (error) {
            toast.error(getApiErrorMessage(error, t("somethingWentWrong")))
        }
    }

    const handleSetPending = async (event: React.MouseEvent) => {
        event.preventDefault()
        if (!pendingTarget) return
        try {
            await updateSubmissionStatus.mutateAsync({
                submissionId: pendingTarget.id,
                status: "PENDING",
            })
            setPendingTarget(null)
        } catch (error) {
            toast.error(getApiErrorMessage(error, t("somethingWentWrong")))
        }
    }

    const handleOrderStatus = async (event: React.MouseEvent) => {
        event.preventDefault()
        if (!orderStatusTarget) return
        try {
            await updateOrderStatus.mutateAsync({
                orderId: orderStatusTarget.order.id,
                status: orderStatusTarget.status,
            })
            setOrderStatusTarget(null)
        } catch (error) {
            toast.error(getApiErrorMessage(error, t("somethingWentWrong")))
        }
    }

    const handleReject = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!rejectTarget) return
        if (rejectionReason.trim().length < 2) {
            setRejectionError(t("rejectionReasonRequired"))
            return
        }
        setRejectionError(null)
        try {
            await updateSubmissionStatus.mutateAsync({
                submissionId: rejectTarget.id,
                status: "REJECTED",
                rejectionReason: rejectionReason.trim(),
            })
            setRejectTarget(null)
        } catch (error) {
            setRejectionError(getApiErrorMessage(error, t("somethingWentWrong")))
        }
    }

    const hasSubmissionFilters = submissionStatus !== "ALL"
    const hasOrderFilters = orderStatus !== "ALL" || orderSearch.trim().length > 0

    const submissionEmptyTitle = hasSubmissionFilters ? t("noResultsTitle") : t("emptySubmissionsTitle")
    const submissionEmptyDesc = hasSubmissionFilters ? t("noResultsDesc") : t("emptySubmissionsDesc")
    const orderEmptyTitle = hasOrderFilters ? t("noResultsTitle") : t("emptyOrdersTitle")
    const orderEmptyDesc = hasOrderFilters ? t("noResultsDesc") : t("emptyOrdersDesc")

    const tabButtonClass = (active: boolean) =>
        cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
            active
                ? "bg-orange-500 text-white shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )

    return (
        <div className="space-y-8 pt-1 pb-8">
            <header className="space-y-2">
                <h1 className="heading text-color">{t("title")}</h1>
                <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                    {t("subtitle")}
                </p>
            </header>

            <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-black/10 bg-card/60 p-1 dark:border-white/10">
                <button
                    type="button"
                    onClick={() => setView("submissions")}
                    className={tabButtonClass(view === "submissions")}
                    aria-pressed={view === "submissions"}
                >
                    <Inbox className="size-4" />
                    {t("tabSubmissions")}
                </button>
                <button
                    type="button"
                    onClick={() => setView("orders")}
                    className={tabButtonClass(view === "orders")}
                    aria-pressed={view === "orders"}
                >
                    <ClipboardList className="size-4" />
                    {t("tabOrders")}
                </button>
            </div>

            {view === "submissions" ? (
                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                            <h2 className="font-raleway text-lg font-semibold">{t("submissionsTitle")}</h2>
                            <p className="text-sm text-muted-foreground">{t("submissionsDesc")}</p>
                        </div>
                        <select
                            value={submissionStatus}
                            onChange={(event) =>
                                setSubmissionStatus(event.target.value as SubmissionFilter)
                            }
                            className={selectClass}
                            aria-label={t("filterSubmissionStatus")}
                        >
                            <option value="ALL">{t("filterAll")}</option>
                            <option value="PENDING">{t("pending")}</option>
                            <option value="CONVERTED">{t("converted")}</option>
                            <option value="REJECTED">{t("rejected")}</option>
                        </select>
                    </div>

                    {submissionsQuery.isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Skeleton key={index} className="h-16 w-full rounded-2xl" />
                            ))}
                        </div>
                    ) : submissionsQuery.isError ? (
                        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                            {t("loadError")}
                        </div>
                    ) : submissions.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-black/15 px-6 py-14 text-center dark:border-white/15">
                            <p className="font-medium">{submissionEmptyTitle}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{submissionEmptyDesc}</p>
                        </div>
                    ) : (
                        <>
                            <SubmissionsTable
                                submissions={submissions}
                                canManage={canManage}
                                onView={openSubmission}
                                onConvert={requestConvert}
                                onReject={requestReject}
                                onSetPending={requestPending}
                            />
                            {submissionMeta ? (
                                <PaginationControls
                                    meta={submissionMeta}
                                    onPageChange={setSubmissionPage}
                                    onLimitChange={setSubmissionLimit}
                                />
                            ) : null}
                        </>
                    )}
                </section>
            ) : (
                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                            <h2 className="font-raleway text-lg font-semibold">{t("ordersTitle")}</h2>
                            <p className="text-sm text-muted-foreground">{t("ordersDesc")}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={orderSearchInput}
                                    onChange={(event) => setOrderSearchInput(event.target.value)}
                                    placeholder={t("searchOrdersPlaceholder")}
                                    aria-label={t("searchOrdersPlaceholder")}
                                    className="h-8 w-56 rounded-full border border-black/15 pl-9 dark:border-white/15"
                                />
                            </div>
                            <select
                                value={orderStatus}
                                onChange={(event) => setOrderStatus(event.target.value as OrderFilter)}
                                className={selectClass}
                                aria-label={t("filterOrderStatus")}
                            >
                                <option value="ALL">{t("filterAll")}</option>
                                <option value="PENDING_CONFIRMATION">{t("pendingConfirmation")}</option>
                                <option value="CONFIRM">{t("confirmed")}</option>
                                <option value="CANCELLED">{t("cancelled")}</option>
                            </select>
                        </div>
                    </div>

                    {ordersQuery.isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Skeleton key={index} className="h-16 w-full rounded-2xl" />
                            ))}
                        </div>
                    ) : ordersQuery.isError ? (
                        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                            {t("loadOrdersError")}
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-black/15 px-6 py-14 text-center dark:border-white/15">
                            <p className="font-medium">{orderEmptyTitle}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{orderEmptyDesc}</p>
                        </div>
                    ) : (
                        <>
                            <OrdersTable
                                orders={orders}
                                canManage={canManage}
                                onView={setSelectedOrder}
                                onConfirm={(order) => requestOrderStatus(order, "CONFIRM")}
                                onCancel={(order) => requestOrderStatus(order, "CANCELLED")}
                            />
                            {orderMeta ? (
                                <PaginationControls
                                    meta={orderMeta}
                                    onPageChange={setOrderPage}
                                    onLimitChange={setOrderLimit}
                                />
                            ) : null}
                        </>
                    )}
                </section>
            )}

            <SubmissionDetailDialog
                open={!!detailSubmissionId}
                onOpenChange={(open) => {
                    if (!open) setDetailSubmissionId(null)
                }}
                businessId={businessId}
                submissionId={detailSubmissionId}
                canManage={canManage}
                onConvert={requestConvert}
                onReject={requestReject}
                onSetPending={requestPending}
            />

            <OrderDetailDialog
                order={selectedOrder}
                open={!!selectedOrder}
                onOpenChange={(open) => {
                    if (!open) setSelectedOrder(null)
                }}
                canManage={canManage}
                onConfirm={(order) => requestOrderStatus(order, "CONFIRM")}
                onCancel={(order) => requestOrderStatus(order, "CANCELLED")}
            />

            <AlertDialog
                open={!!convertTarget}
                onOpenChange={(open) => {
                    if (!open) setConvertTarget(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("convertTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {convertTarget
                                ? t("convertDesc", { name: convertTarget.customerName })
                                : undefined}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t("back")}</AlertDialogCancel>
                        <AlertDialogAction
                            disabled={convert.isPending}
                            onClick={handleConvert}
                            className="bg-orange-500"
                        >
                            {convert.isPending ? t("converting") : t("convertAction")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog
                open={!!pendingTarget}
                onOpenChange={(open) => {
                    if (!open) setPendingTarget(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("setPendingTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {pendingTarget
                                ? t("setPendingDesc", { name: pendingTarget.customerName })
                                : undefined}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t("back")}</AlertDialogCancel>
                        <AlertDialogAction
                            disabled={updateSubmissionStatus.isPending}
                            onClick={handleSetPending}
                            className="bg-orange-500"
                        >
                            {updateSubmissionStatus.isPending ? t("updating") : t("setPendingAction")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog
                open={!!rejectTarget}
                onOpenChange={(open) => {
                    if (!open) setRejectTarget(null)
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t("rejectTitle")}</DialogTitle>
                        <DialogDescription>
                            {rejectTarget
                                ? t("rejectDesc", { name: rejectTarget.customerName })
                                : undefined}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleReject}>
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="rejection-reason">
                                    {t("rejectionReason")}
                                </FieldLabel>
                                <Textarea
                                    id="rejection-reason"
                                    value={rejectionReason}
                                    onChange={(event) => {
                                        setRejectionReason(event.target.value)
                                        setRejectionError(null)
                                    }}
                                    placeholder={t("rejectionReasonPlaceholder")}
                                    aria-invalid={!!rejectionError}
                                    className="border border-black/15 dark:border-white/15"
                                />
                                {rejectionError ? (
                                    <p role="alert" className="text-sm text-destructive">
                                        {rejectionError}
                                    </p>
                                ) : null}
                            </Field>
                        </FieldGroup>
                        <DialogFooter className="mt-4">
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={updateSubmissionStatus.isPending}
                            >
                                {updateSubmissionStatus.isPending ? t("rejecting") : t("rejectAction")}
                            </Button>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    {t("back")}
                                </Button>
                            </DialogClose>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <AlertDialog
                open={!!orderStatusTarget}
                onOpenChange={(open) => {
                    if (!open) setOrderStatusTarget(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {orderStatusTarget?.status === "CONFIRM"
                                ? t("confirmOrderTitle")
                                : t("cancelOrderTitle")}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {orderStatusTarget
                                ? orderStatusTarget.status === "CONFIRM"
                                    ? t("confirmOrderDesc", {
                                          orderNumber: orderStatusTarget.order.orderNumber,
                                      })
                                    : t("cancelOrderDesc", {
                                          orderNumber: orderStatusTarget.order.orderNumber,
                                      })
                                : undefined}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t("back")}</AlertDialogCancel>
                        {orderStatusTarget?.status === "CANCELLED" ? (
                            <AlertDialogAction
                                variant="destructive"
                                disabled={updateOrderStatus.isPending}
                                onClick={handleOrderStatus}
                            >
                                {updateOrderStatus.isPending
                                    ? t("updating")
                                    : t("cancelOrderAction")}
                            </AlertDialogAction>
                        ) : (
                            <AlertDialogAction
                                disabled={updateOrderStatus.isPending}
                                onClick={handleOrderStatus}
                                className="bg-orange-500"
                            >
                                {updateOrderStatus.isPending
                                    ? t("updating")
                                    : t("confirmOrderAction")}
                            </AlertDialogAction>
                        )}
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
