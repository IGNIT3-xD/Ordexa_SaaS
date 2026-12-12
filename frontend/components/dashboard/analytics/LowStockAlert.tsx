import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LowStockVariant } from "@/hooks/useAnalytics";
import { AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

export function LowStockAlert({ data, businessId }: { data: LowStockVariant[]; businessId: string }) {
    const t = useTranslations("Dashboard");

    return (
        <Card className="bg-white/40 dark:bg-black/40 backdrop-blur-xl border-black/5 dark:border-white/10">
            <CardHeader>
                <CardTitle className="font-raleway text-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    {t("lowStockTitle")}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                        {t("lowStockPlaceholder")}
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {data.map((variant) => (
                            <li key={variant.id} className="flex items-center justify-between gap-3 p-2 rounded-lg bg-amber-500/5 border border-amber-500/20">
                                <div className="min-w-0">
                                    <p className="text-sm font-medium truncate">
                                        {variant.product.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {[variant.color, variant.size].filter(Boolean).join(" / ")}
                                    </p>
                                </div>
                                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-1 rounded-md shrink-0">
                                    {variant.stock} left
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
                {data.length > 0 && (
                    <Link
                        href={`/dashboard/${businessId}/products`}
                        className="block text-center text-xs text-orange-500 hover:underline mt-4"
                    >
                        Manage inventory →
                    </Link>
                )}
            </CardContent>
        </Card>
    );
}