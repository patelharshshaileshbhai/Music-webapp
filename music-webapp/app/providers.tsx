'use client'

import { SessionProvider } from 'next-auth/react'
import { ReactNode } from 'react'
import { ToastProvider } from '@/components/Toast'
import { PlayerProvider } from '@/lib/PlayerContext'

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ToastProvider>
        <PlayerProvider>
          {children}
        </PlayerProvider>
      </ToastProvider>
    </SessionProvider>
  )
}
