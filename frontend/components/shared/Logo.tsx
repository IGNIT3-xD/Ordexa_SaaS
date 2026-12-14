import Image from 'next/image'
import { cn } from '@/lib/utils'

type LogoSize = 'sm' | 'md' | 'lg'

interface LogoProps {
    size?: LogoSize
    className?: string
}

const SIZE_STYLES: Record<LogoSize, { className: string; dimension: number }> = {
    // Navbar / compact header
    sm: {
        className: 'h-7 w-auto max-w-[132px]',
        dimension: 28,
    },
    // Default header / card / auth screen
    md: {
        className: 'h-9 w-auto max-w-[168px]',
        dimension: 36,
    },
    // Hero / splash / brand showcase
    lg: {
        className: 'h-12 w-auto max-w-[220px]',
        dimension: 48,
    },
}

const Logo = ({ size = 'md', className }: LogoProps) => {
    const current = SIZE_STYLES[size]

    return (
        <Image
            src="/logo.webp"
            alt="Ordexa logo"
            width={current.dimension}
            height={current.dimension}
            className={cn(
                'shrink-0 select-none object-contain',
                current.className,
                className
            )}
            priority
        />
    )
}

export default Logo