'use client'

import { useSession, signIn, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Home, 
  Search, 
  Library, 
  Heart, 
  Upload, 
  Settings, 
  LogIn, 
  LogOut,
  Music2,
  Disc3
} from 'lucide-react'

export default function Sidebar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  const navItems = [
    { name: 'Home', icon: Home, href: '/' },
    { name: 'Search', icon: Search, href: '/search' },
    { name: 'Library', icon: Library, href: '/library' },
    { name: 'Favorites', icon: Heart, href: '/favorites' },
  ]

  const isActive = (href: string) => pathname === href

  return (
    <div className="w-64 bg-black border-r border-white/10 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative">
            <Disc3 className="w-10 h-10 text-primary animate-spin-slow" />
            <Music2 className="w-5 h-5 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <h1 className="text-2xl font-display gradient-text">SoundWave</h1>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${
              isActive(item.href)
                ? 'bg-primary/20 text-primary border border-primary/30 glow-primary'
                : 'text-lightgray hover:text-white hover:bg-white/5'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}

        {session && (
          <>
            <div className="pt-4 border-t border-white/10 mt-4">
              <Link
                href="/upload"
                className="flex items-center gap-4 px-4 py-3 rounded-lg bg-gradient-to-r from-primary/20 to-purple-500/20 text-white border border-primary/30 hover:border-primary transition-all"
              >
                <Upload className="w-5 h-5" />
                <span className="font-medium">Upload Music</span>
              </Link>
            </div>
            
            <Link
              href="/settings"
              className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${
                isActive('/settings')
                  ? 'bg-white/10 text-white'
                  : 'text-lightgray hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span className="font-medium">Settings</span>
            </Link>
          </>
        )}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-white/10">
        {session ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
              {session.user?.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name || 'User'}
                  className="w-10 h-10 rounded-full border-2 border-primary"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {session.user?.name}
                </p>
                <p className="text-xs text-lightgray truncate">
                  {session.user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => signIn('google')}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-primary to-green-600 text-white font-medium hover:shadow-lg hover:shadow-primary/50 transition-all"
          >
            <LogIn className="w-5 h-5" />
            <span>Sign In with Google</span>
          </button>
        )}
      </div>
    </div>
  )
}
