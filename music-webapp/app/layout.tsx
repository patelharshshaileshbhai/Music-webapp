import './globals.css'
import { Inter } from 'next/font/google'
import Providers from './providers'
import Sidebar from '@/components/Sidebar'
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
      <body className={inter.className}>
        <Providers>
          <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto pb-32">
              {children}
            </main>
          </div>
          <Player />
        </Providers>
      </body>
    </html>
  )
}
