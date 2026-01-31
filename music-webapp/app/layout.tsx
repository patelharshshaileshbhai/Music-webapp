import './globals.css'
import { Inter } from 'next/font/google'
import Providers from './providers'
import Sidebar, { MobileMenuProvider, MobileHeader, MobileSidebar, BottomNavigation } from '@/components/Sidebar'
import Player from '@/components/Player'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'SoundWave - Your Music Sanctuary',
  description: 'Stream and discover music in a whole new way',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      </head>
      <body className={inter.className}>
        <Providers>
          <MobileMenuProvider>
            {/* Mobile Header */}
            <MobileHeader />

            {/* Mobile Sidebar Overlay */}
            <MobileSidebar />

            <div className="flex h-screen overflow-hidden">
              {/* Desktop Sidebar */}
              <Sidebar />

              {/* Main Content */}
              <main className="flex-1 overflow-y-auto pt-16 lg:pt-0 pb-40 lg:pb-32">
                {children}
              </main>
            </div>

            {/* Bottom Navigation for Mobile */}
            <BottomNavigation />

            {/* Player */}
            <Player />
          </MobileMenuProvider>
        </Providers>
      </body>
    </html>
  )
}
