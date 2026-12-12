import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TopProduct } from "@/hooks/useAnalytics";
import { Trophy } from "lucide-react";
import { useTranslations } from "next-intl";

export function TopProducts({ data }: { data: TopProduct[] }) {
    const t = useTranslations("Dashboard");

    return (
        <Card className="bg-white/40 dark:bg-black/40 backdrop-blur-xl border-black/5 dark:border-white/10">
            <CardHeader>
                <CardTitle className="font-raleway text-lg flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-orange-500" />
                    {t("productTile")}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                        {t("productPlaceholder")}
                    </p>
                ) : (
                    <ul className="space-y-4">
                        {data.map((product, i) => (
                            <li key={product.productName} className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center text-xs font-bold shrink-0">
                                    {i + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{product.productName}</p>
                                    <p className="text-xs text-muted-foreground">{product.unitsSold} sold</p>
                                </div>
                                <p className="text-sm font-semibold font-raleway">
                                    ৳{product.revenue.toLocaleString()}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}