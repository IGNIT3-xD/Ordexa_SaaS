"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Package, Search, Truck, TriangleAlert } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmedOrdersTable } from "@/components/dashboard/shipments/ConfirmedOrdersTable"
import { ShipmentDetailDialog } from "@/components/dashboard/shipments/ShipmentDetailDialog"
import { ShipmentsTable } from "@/components/dashboard/shipments/ShipmentsTable"
import {
    PaginationControls,
} from "@/components/dashboard/shipments/shipments-shared"
import { useCurrentBusiness } from "@/hooks/useBusinessMutations"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { useOrders, type Order } from "@/hooks/useOrderSubmissions"
import {
    useBookShipment,
    useRetryShipment,
    useShipments,
    type Shipment,
    type ShipmentStatus,
} from "@/hooks/useShipments"
import { useGetConnections } from "@/hooks/useSteadfastCourier"
import { getApiErrorMessage } from "@/lib/api-error"
import { cn } from "@/lib/utils"

type View = "confirmed" | "shipments"
type ShipmentStatusFilter = "ALL" | ShipmentStatus

const selectClass =
    "h-8 rounded-full border border-black/15 bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-white/15 dark:bg-input/30"

export default function ShipmentsPageClient() {
    const t = useTranslations("Shipments")
    const params = useParams()
    const businessId = params.businessId as string

    const { data: business } = useCurrentBusiness(businessId)
    const canManage = business?.role === "OWNER" || business?.role === "MANAGER"

    const { data: connections, isLoading: connectionsLoading } = useGetConnections(businessId)
    const hasCourier = connections?.some((connection) => connection.isActive) ?? false

    const [view, setView] = useState<View>("confirmed")

    // Confirmed orders filters
    const [confirmedSearchInput, setConfirmedSearchInput] = useState("")
    const confirmedSearch = useDebouncedValue(confirmedSearchInput, 400)
    const [confirmedPage, setConfirmedPage] = useState(1)
    const [confirmedLimit, setConfirmedLimit] = useState(10)

    // Shipments filters
    const [shipmentStatus, setShipmentStatus] = useState<ShipmentStatusFilter>("ALL")
    const [shipmentSearchInput, setShipmentSearchInput] = useState("")
    const shipmentSearch = useDebouncedValue(shipmentSearchInput, 400)
    const [shipmentPage, setShipmentPage] = useState(1)
    const [shipmentLimit, setShipmentLimit] = useState(10)

    useEffect(() => {
        setConfirmedPage(1)
    }, [confirmedSearch, confirmedLimit])

    useEffect(() => {
        setShipmentPage(1)
    }, [shipmentStatus, shipmentSearch, shipmentLimit])

    const confirmedOrdersQuery = useOrders(
        businessId,
        {
            status: "CONFIRM",
            search: confirmedSearch || undefined,
            page: confirmedPage,
            limit: confirmedLimit,
        },
        view === "confirmed"
    )
    const shipmentsQuery = useShipments(
        businessId,
        {
            status: shipmentStatus === "ALL" ? undefined : shipmentStatus,
            search: shipmentSearch || undefined,
            page: shipmentPage,
            limit: shipmentLimit,
        },
        view === "shipments"
    )
    // Lightweight recent-shipments lookup used to mark booked orders in the ready-to-ship tab.
    const recentShipmentsQuery = useShipments(businessId, { page: 1, limit: 50 })

    const confirmedOrders = confirmedOrdersQuery.data?.data ?? []
    const confirmedMeta = confirmedOrdersQuery.data?.meta
    const shipments = shipmentsQuery.data?.data ?? []
    const shipmentMeta = shipmentsQuery.data?.meta

    const shipmentByOrderId = useMemo(() => {
        const map = new Map<string, Shipment>()
        for (const shipment of recentShipmentsQuery.data?.data ?? []) {
            map.set(shipment.orderId, shipment)
        }
        return map
    }, [recentShipmentsQuery.data])

    useEffect(() => {
        if (confirmedMeta && confirmedMeta.totalPages > 0 && confirmedPage > confirmedMeta.totalPages) {
            setConfirmedPage(confirmedMeta.totalPages)
        }
    }, [confirmedMeta, confirmedPage])

    useEffect(() => {
        if (shipmentMeta && shipmentMeta.totalPages > 0 && shipmentPage > shipmentMeta.totalPages) {
            setShipmentPage(shipmentMeta.totalPages)
        }
    }, [shipmentMeta, shipmentPage])

    const bookShipment = useBookShipment(businessId)
    const retryShipment = useRetryShipment(businessId)

    const [detailShipmentId, setDetailShipmentId] = useState<string | null>(null)
    const [bookTarget, setBookTarget] = useState<Order | null>(null)
    const [retryTarget, setRetryTarget] = useState<Shipment | null>(null)
    const [bookingOrderId, setBookingOrderId] = useState<string | null>(null)

    const requestRetry = (shipment: Shipment) => {
        setDetailShipmentId(null)
        setRetryTarget(shipment)
    }

    const handleBook = async (event: React.MouseEvent) => {
        event.preventDefault()
        if (!bookTarget) return
        setBookingOrderId(bookTarget.id)
        try {
            await bookShipment.mutateAsync(bookTarget.id)
            setBookTarget(null)
        } catch (error) {
            toast.error(getApiErrorMessage(error, t("somethingWentWrong")))
        } finally {
            setBookingOrderId(null)
        }
    }

    const handleRetry = async (event: React.MouseEvent) => {
        event.preventDefault()
        if (!retryTarget) return
        try {
            await retryShipment.mutateAsync(retryTarget.id)
            setRetryTarget(null)
        } catch (error) {
            toast.error(getApiErrorMessage(error, t("somethingWentWrong")))
        }
    }

    const tabButtonClass = (active: boolean) =>
        cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
            active
                ? "bg-orange-500 text-white shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )

    const hasConfirmedFilters = confirmedSearch.trim().length > 0
    const hasShipmentFilters =
        shipmentStatus !== "ALL" || shipmentSearch.trim().length > 0

    return (
        <div className="space-y-8 pt-1 pb-8">
            <header className="space-y-2">
                <h1 className="heading text-color">{t("title")}</h1>
                <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                    {t("subtitle")}
                </p>
            </header>

            {!connectionsLoading && !hasCourier ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
                    <span className="flex items-center gap-2">
                        <TriangleAlert className="size-4 shrink-0" />
                        {t("courierMissing")}
                    </span>
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/${businessId}/settings`}>{t("connectCourier")}</Link>
                    </Button>
                </div>
            ) : null}

            <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-black/10 bg-card/60 p-1 dark:border-white/10">
                <button
                    type="button"
                    onClick={() => setView("confirmed")}
                    className={tabButtonClass(view === "confirmed")}
                    aria-pressed={view === "confirmed"}
                >
                    <Truck className="size-4" />
                    {t("tabConfirmed")}
                </button>
                <button
                    type="button"
                    onClick={() => setView("shipments")}
                    className={tabButtonClass(view === "shipments")}
                    aria-pressed={view === "shipments"}
                >
                    <Package className="size-4" />
                    {t("tabShipments")}
                </button>
            </div>

            {view === "confirmed" ? (
                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                            <h2 className="font-raleway text-lg font-semibold">{t("confirmedTitle")}</h2>
                            <p className="text-sm text-muted-foreground">{t("confirmedDesc")}</p>
                        </div>
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={confirmedSearchInput}
                                onChange={(event) => setConfirmedSearchInput(event.target.value)}
                                placeholder={t("searchConfirmedPlaceholder")}
                                aria-label={t("searchConfirmedPlaceholder")}
                                className="h-8 w-64 rounded-full border border-black/15 pl-9 dark:border-white/15"
                            />
                        </div>
                    </div>

                    {confirmedOrdersQuery.isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Skeleton key={index} className="h-16 w-full rounded-2xl" />
                            ))}
                        </div>
                    ) : confirmedOrdersQuery.isError ? (
                        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                            {t("loadOrdersError")}
                        </div>
                    ) : confirmedOrders.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-black/15 px-6 py-14 text-center dark:border-white/15">
                            <p className="font-medium">
                                {hasConfirmedFilters ? t("noResultsTitle") : t("emptyConfirmedTitle")}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {hasConfirmedFilters ? t("noResultsDesc") : t("emptyConfirmedDesc")}
                            </p>
                        </div>
                    ) : (
                        <>
                            <ConfirmedOrdersTable
                                orders={confirmedOrders}
                                shipmentByOrderId={shipmentByOrderId}
                                canManage={canManage}
                                canBook={hasCourier}
                                bookingOrderId={bookingOrderId}
                                onBook={setBookTarget}
                                onViewShipment={(shipment) => setDetailShipmentId(shipment.id)}
                            />
                            {confirmedMeta ? (
                                <PaginationControls
                                    meta={confirmedMeta}
                                    onPageChange={setConfirmedPage}
                                    onLimitChange={setConfirmedLimit}
                                />
                            ) : null}
                        </>
                    )}
                </section>
            ) : (
                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                            <h2 className="font-raleway text-lg font-semibold">{t("shipmentsTitle")}</h2>
                            <p className="text-sm text-muted-foreground">{t("shipmentsDesc")}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={shipmentSearchInput}
                                    onChange={(event) => setShipmentSearchInput(event.target.value)}
                                    placeholder={t("searchShipmentsPlaceholder")}
                                    aria-label={t("searchShipmentsPlaceholder")}
                                    className="h-8 w-64 rounded-full border border-black/15 pl-9 dark:border-white/15"
                                />
                            </div>
                            <select
                                value={shipmentStatus}
                                onChange={(event) =>
                                    setShipmentStatus(event.target.value as ShipmentStatusFilter)
                                }
                                className={selectClass}
                                aria-label={t("filterStatus")}
                            >
                                <option value="ALL">{t("filterAll")}</option>
                                <option value="PENDING">{t("statusPending")}</option>
                                <option value="BOOKED">{t("statusBooked")}</option>
                                <option value="IN_TRANSIT">{t("statusInTransit")}</option>
                                <option value="DELIVERED">{t("statusDelivered")}</option>
                                <option value="CANCELLED">{t("statusCancelled")}</option>
                                <option value="FAILED">{t("statusFailed")}</option>
                            </select>
                        </div>
                    </div>

                    {shipmentsQuery.isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Skeleton key={index} className="h-16 w-full rounded-2xl" />
                            ))}
                        </div>
                    ) : shipmentsQuery.isError ? (
                        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                            {t("loadShipmentsError")}
                        </div>
                    ) : shipments.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-black/15 px-6 py-14 text-center dark:border-white/15">
                            <p className="font-medium">
                                {hasShipmentFilters ? t("noResultsTitle") : t("emptyShipmentsTitle")}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {hasShipmentFilters ? t("noResultsDesc") : t("emptyShipmentsDesc")}
                            </p>
                        </div>
                    ) : (
                        <>
                            <ShipmentsTable
                                shipments={shipments}
                                canManage={canManage}
                                canRetry={hasCourier}
                                onView={(shipment) => setDetailShipmentId(shipment.id)}
                                onRetry={requestRetry}
                            />
                            {shipmentMeta ? (
                                <PaginationControls
                                    meta={shipmentMeta}
                                    onPageChange={setShipmentPage}
                                    onLimitChange={setShipmentLimit}
                                />
                            ) : null}
                        </>
                    )}
                </section>
            )}

            <ShipmentDetailDialog
                open={!!detailShipmentId}
                onOpenChange={(open) => {
                    if (!open) setDetailShipmentId(null)
                }}
                businessId={businessId}
                shipmentId={detailShipmentId}
                canManage={canManage}
                canRetry={hasCourier}
                onRetry={requestRetry}
            />

            <AlertDialog
                open={!!bookTarget}
                onOpenChange={(open) => {
                    if (!open) setBookTarget(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("bookTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {bookTarget
                                ? t("bookDesc", { orderNumber: bookTarget.orderNumber })
                                : undefined}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t("back")}</AlertDialogCancel>
                        <AlertDialogAction
                            disabled={bookShipment.isPending}
                            onClick={handleBook}
                            className="bg-orange-500"
                        >
                            {bookShipment.isPending ? t("booking") : t("bookAction")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog
                open={!!retryTarget}
                onOpenChange={(open) => {
                    if (!open) setRetryTarget(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("retryTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {retryTarget
                                ? t("retryDesc", { orderNumber: retryTarget.order.orderNumber })
                                : undefined}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t("back")}</AlertDialogCancel>
                        <AlertDialogAction
                            disabled={retryShipment.isPending}
                            onClick={handleRetry}
                            className="bg-orange-500"
                        >
                            {retryShipment.isPending ? t("retrying") : t("retryAction")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
