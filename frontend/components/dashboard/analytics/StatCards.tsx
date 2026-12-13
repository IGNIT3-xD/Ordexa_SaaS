import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    subtitle?: string;
    accent?: "orange" | "green" | "blue" | "red";
}

const ACCENT_MAP = {
    orange: "bg-orange-500/10 text-orange-600 dark:bg-orange-400/10 dark:text-orange-400",
    green: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400",
    blue: "bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-400",
    red: "bg-rose-500/10 text-rose-700 dark:bg-rose-400/10 dark:text-rose-400",
} as const;

export function StatCard({
    title,
    value,
    icon,
    subtitle,
    accent = "orange",
}: StatCardProps) {
    return (
        <Card className="rounded-xl border border-border/70 bg-card/80 py-0 shadow-none backdrop-blur-md transition-colors hover:border-border">
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1">
                        <p className="text-sm md:text-[16px] font-medium text-muted-foreground">
                            {title}
                        </p>
                        <p className="truncate text-2xl font-semibold tracking-tight text-foreground tabular-nums md:text-[28px]">
                            {value}
                        </p>
                        {subtitle ? (
                            <p className="truncate text-sm md:text-[16px] text-muted-foreground/85">
                                {subtitle}
                            </p>
                        ) : null}
                    </div>

                    <div
                        className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 hover:scale-[1.03]",
                            ACCENT_MAP[accent]
                        )}
                    >
                        {icon}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}