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
    orange: "bg-orange-500/10 text-orange-500",
    green: "bg-green-500/10 text-green-500",
    blue: "bg-blue-500/10 text-blue-500",
    red: "bg-red-500/10 text-red-500",
};

export function StatCard({ title, value, icon, subtitle, accent = "orange" }: StatCardProps) {
    return (
        <Card className="overflow-hidden bg-white/40 dark:bg-black/40 backdrop-blur-xl border-black/5 dark:border-white/10">
            <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <p className="text-base md:text-xl font-raleway font-medium tracking-wider text-black dark:text-white mb-2">
                            {title}
                        </p>
                        <p className="text-3xl md:text-4xl font-medium text-color truncate">
                            {value}
                        </p>
                        {subtitle && (
                            <p className="mt-2 text-xs md:text-base text-muted-foreground">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0", ACCENT_MAP[accent])}>
                        {icon}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}