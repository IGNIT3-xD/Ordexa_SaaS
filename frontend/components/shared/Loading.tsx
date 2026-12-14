import Image from "next/image";

export default function Loading() {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Loading"
            className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 bg-background px-4 text-foreground transition-colors"
        >
            <div className="relative flex items-center justify-center">
                <div
                    aria-hidden="true"
                    className="absolute size-16 rounded-full bg-orange-500/15 blur-xl dark:bg-orange-500/20"
                />
                <Image
                    src="/logo.svg"
                    alt="Ordexa logo"
                    width={54}
                    height={54}
                    priority
                    className="relative size-12 animate-pulse object-contain select-none"
                />
            </div>

            <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-1.5 animate-bounce rounded-full bg-orange-500 [animation-delay:-0.2s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-orange-500 [animation-delay:-0.1s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-orange-500" />
            </div>
        </div>
    );
}