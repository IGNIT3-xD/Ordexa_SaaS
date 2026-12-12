import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
    return (
        <div className="space-y-6 pb-8 animate-in fade-in duration-500">
            {/* Header Skeleton */}
            <div className="space-y-2">
                <Skeleton className="h-8 w-48 rounded-lg" />
                <Skeleton className="h-4 w-72 rounded-md" />
            </div>

            {/* Stat Cards Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="p-6 rounded-2xl border border-black/5 dark:border-white/10 bg-white/40 dark:bg-black/40 backdrop-blur-xl"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-3 w-full">
                                <Skeleton className="h-3 w-24" />
                                <Skeleton className="h-8 w-32" />
                            </div>
                            <Skeleton className="w-12 h-12 rounded-2xl shrink-0" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Sales Chart Skeleton */}
            <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white/40 dark:bg-black/40 backdrop-blur-xl p-6">
                <Skeleton className="h-6 w-48 mb-6" />
                <Skeleton className="h-70 w-full rounded-xl" />
            </div>

            {/* Two Column Layout Skeleton (Top Products + Low Stock) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Products */}
                <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white/40 dark:bg-black/40 backdrop-blur-xl p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <Skeleton className="w-5 h-5 rounded-md" />
                        <Skeleton className="h-6 w-32" />
                    </div>
                    <div className="space-y-6">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center gap-4">
                                <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
                                <div className="space-y-2 flex-1">
                                    <Skeleton className="h-4 w-3/4" />
                                    <Skeleton className="h-3 w-1/4" />
                                </div>
                                <Skeleton className="h-5 w-16" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Low Stock */}
                <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white/40 dark:bg-black/40 backdrop-blur-xl p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <Skeleton className="w-5 h-5 rounded-md" />
                        <Skeleton className="h-6 w-40" />
                    </div>
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-black/5 dark:border-white/5 bg-black/5 dark:bg-white/5">
                                <div className="space-y-2 flex-1">
                                    <Skeleton className="h-4 w-1/2" />
                                    <Skeleton className="h-3 w-1/4" />
                                </div>
                                <Skeleton className="h-6 w-16 rounded-md" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}