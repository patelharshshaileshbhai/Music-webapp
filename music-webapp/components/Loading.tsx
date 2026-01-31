'use client'

import { Loader2 } from 'lucide-react'

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg'
    className?: string
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-6 h-6',
        lg: 'w-8 h-8',
    }

    return (
        <Loader2 className={`animate-spin text-primary ${sizeClasses[size]} ${className}`} />
    )
}

interface LoadingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    loading?: boolean
    children: React.ReactNode
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
}

export function LoadingButton({
    loading = false,
    children,
    variant = 'primary',
    size = 'md',
    disabled,
    className = '',
    ...props
}: LoadingButtonProps) {
    const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium transition-all rounded-lg disabled:opacity-50 disabled:cursor-not-allowed'

    const variantClasses = {
        primary: 'bg-gradient-to-r from-primary to-green-600 text-white hover:shadow-lg hover:shadow-primary/50',
        secondary: 'bg-white/10 text-white border border-white/20 hover:bg-white/20',
        danger: 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20',
        ghost: 'text-lightgray hover:text-white hover:bg-white/10',
    }

    const sizeClasses = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2',
        lg: 'px-6 py-3 text-lg',
    }

    return (
        <button
            disabled={loading || disabled}
            className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            {...props}
        >
            {loading && <LoadingSpinner size="sm" />}
            {children}
        </button>
    )
}

// Full page loader
export function PageLoader() {
    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-primary/30 rounded-full" />
                    <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-primary rounded-full animate-spin" />
                </div>
                <p className="text-lightgray animate-pulse">Loading...</p>
            </div>
        </div>
    )
}

// Skeleton loader for content
export function Skeleton({ className = '' }: { className?: string }) {
    return (
        <div className={`animate-pulse bg-white/10 rounded ${className}`} />
    )
}

// Card skeleton
export function CardSkeleton() {
    return (
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
        </div>
    )
}
