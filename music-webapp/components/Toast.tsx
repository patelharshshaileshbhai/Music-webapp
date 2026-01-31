'use client'

import * as React from 'react'
import * as ToastPrimitives from '@radix-ui/react-toast'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'

// Toast context for global access
interface ToastContextType {
    toast: (options: ToastOptions) => void
    success: (message: string, description?: string) => void
    error: (message: string, description?: string) => void
    info: (message: string, description?: string) => void
    warning: (message: string, description?: string) => void
}

interface ToastOptions {
    title: string
    description?: string
    type?: 'success' | 'error' | 'info' | 'warning'
    duration?: number
}

interface ToastItem extends ToastOptions {
    id: string
}

const ToastContext = React.createContext<ToastContextType | null>(null)

export function useToast() {
    const context = React.useContext(ToastContext)
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider')
    }
    return context
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = React.useState<ToastItem[]>([])

    const addToast = React.useCallback((options: ToastOptions) => {
        const id = Math.random().toString(36).substring(2, 9)
        setToasts((prev) => [...prev, { ...options, id }])
    }, [])

    const removeToast = React.useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, [])

    const toast = React.useCallback((options: ToastOptions) => {
        addToast(options)
    }, [addToast])

    const success = React.useCallback((message: string, description?: string) => {
        addToast({ title: message, description, type: 'success' })
    }, [addToast])

    const error = React.useCallback((message: string, description?: string) => {
        addToast({ title: message, description, type: 'error' })
    }, [addToast])

    const info = React.useCallback((message: string, description?: string) => {
        addToast({ title: message, description, type: 'info' })
    }, [addToast])

    const warning = React.useCallback((message: string, description?: string) => {
        addToast({ title: message, description, type: 'warning' })
    }, [addToast])

    const getIcon = (type?: string) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="w-5 h-5 text-green-500" />
            case 'error':
                return <AlertCircle className="w-5 h-5 text-red-500" />
            case 'warning':
                return <AlertTriangle className="w-5 h-5 text-yellow-500" />
            case 'info':
            default:
                return <Info className="w-5 h-5 text-blue-500" />
        }
    }

    const getBorderColor = (type?: string) => {
        switch (type) {
            case 'success':
                return 'border-green-500/50'
            case 'error':
                return 'border-red-500/50'
            case 'warning':
                return 'border-yellow-500/50'
            case 'info':
            default:
                return 'border-primary/50'
        }
    }

    const getGlowColor = (type?: string) => {
        switch (type) {
            case 'success':
                return 'shadow-green-500/20'
            case 'error':
                return 'shadow-red-500/20'
            case 'warning':
                return 'shadow-yellow-500/20'
            case 'info':
            default:
                return 'shadow-primary/20'
        }
    }

    return (
        <ToastContext.Provider value={{ toast, success, error, info, warning }}>
            <ToastPrimitives.Provider swipeDirection="right">
                {children}
                {toasts.map((t) => (
                    <ToastPrimitives.Root
                        key={t.id}
                        duration={t.duration || 4000}
                        onOpenChange={(open) => {
                            if (!open) removeToast(t.id)
                        }}
                        className={`
              group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-xl border p-4 pr-8 shadow-lg backdrop-blur-xl transition-all
              bg-black/90 ${getBorderColor(t.type)} ${getGlowColor(t.type)}
              data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none
              data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full
            `}
                    >
                        <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 mt-0.5">
                                {getIcon(t.type)}
                            </div>
                            <div className="grid gap-1">
                                <ToastPrimitives.Title className="text-sm font-semibold text-white">
                                    {t.title}
                                </ToastPrimitives.Title>
                                {t.description && (
                                    <ToastPrimitives.Description className="text-sm text-lightgray">
                                        {t.description}
                                    </ToastPrimitives.Description>
                                )}
                            </div>
                        </div>
                        <ToastPrimitives.Close className="absolute right-2 top-2 rounded-full p-1 text-lightgray opacity-0 transition-opacity hover:text-white focus:opacity-100 focus:outline-none group-hover:opacity-100">
                            <X className="h-4 w-4" />
                        </ToastPrimitives.Close>
                    </ToastPrimitives.Root>
                ))}
                <ToastPrimitives.Viewport className="fixed top-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:top-auto sm:bottom-20 sm:right-4 sm:flex-col md:max-w-[420px] gap-2" />
            </ToastPrimitives.Provider>
        </ToastContext.Provider>
    )
}
