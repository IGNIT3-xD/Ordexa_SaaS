"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SalesDataPoint } from "@/hooks/useAnalytics";
import { useTranslations } from "next-intl";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

export function SalesChart({ data }: { data: SalesDataPoint[] }) {
    const t = useTranslations("Dashboard");

    // Format date for display
    const chartData = data.map((d) => ({
        ...d,
        label: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    }));

    return (
        <Card className="bg-white/40 dark:bg-black/40 backdrop-blur-xl border-black/5 dark:border-white/10">
            <CardHeader>
                <CardTitle className="font-raleway text-lg">{t("chartTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
                {chartData.length === 0 ? (
                    <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
                        {t("chartPlaceHolder")}
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={280}>
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#FF6900" stopOpacity={0.4} />
                                    <stop offset="95%" stopColor="#FF6900" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="label" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `৳${v}`} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "rgba(15,15,20,0.95)",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    borderRadius: 12,
                                    color: "#fff",
                                }}
                                formatter={(value) => [`৳${value}`, "Revenue"]}
                            />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#FF6900"
                                strokeWidth={2.5}
                                fillOpacity={1}
                                fill="url(#colorRevenue)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </CardContent>
        </Card>
    );
}