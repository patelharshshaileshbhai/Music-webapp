'use client'

import { useState, useEffect, createContext, useContext } from 'react'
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
  Disc3,
  Menu,
  X
} from 'lucide-react'
import { useToast } from '@/components/Toast'
import { LoadingSpinner } from '@/components/Loading'

// Mobile menu context
const MobileMenuContext = createContext<{
  isOpen: boolean
  setIsOpen: (open: boolean) => void
} | null>(null)

export function useMobileMenu() {
  const context = useContext(MobileMenuContext)
  if (!context) {
    return { isOpen: false, setIsOpen: () => { } }
  }
  return context
}

export function MobileMenuProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <MobileMenuContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </MobileMenuContext.Provider>
  )
}

// Mobile Header
export function MobileHeader() {
  const { isOpen, setIsOpen } = useMobileMenu()

  return (
    <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-lg border-b border-white/10">
      <div className="flex items-center justify-between p-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative">
            <Disc3 className="w-8 h-8 text-primary" />
            <Music2 className="w-4 h-4 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <h1 className="text-xl font-display gradient-text">SoundWave</h1>
        </Link>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Toggle menu"
        >
          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <Menu className="w-6 h-6 text-white" />
          )}
        </button>
      </div>
    </header>
  )
}

// Mobile Sidebar Overlay
export function MobileSidebar() {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const toast = useToast()
  const { isOpen, setIsOpen } = useMobileMenu()
  const [signingIn, setSigningIn] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const navItems = [
    { name: 'Home', icon: Home, href: '/' },
    { name: 'Search', icon: Search, href: '/search' },
    { name: 'Library', icon: Library, href: '/library' },
    { name: 'Favorites', icon: Heart, href: '/favorites' },
  ]

  const isActive = (href: string) => pathname === href

  const handleSignIn = async () => {
    setSigningIn(true)
    toast.info('Signing in...', 'Redirecting to Google')
    try {
      await signIn('google')
    } catch (error) {
      toast.error('Sign in failed', 'Please try again')
      setSigningIn(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    toast.info('Signing out...')
    try {
      await signOut()
      toast.success('Signed out successfully')
    } catch (error) {
      toast.error('Sign out failed', 'Please try again')
      setSigningOut(false)
    }
  }

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false)
  }, [pathname, setIsOpen])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="lg:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <div className="lg:hidden fixed top-0 left-0 bottom-0 w-72 bg-black border-r border-white/10 z-50 overflow-y-auto pt-16 animate-slide-in-left">
        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${isActive(item.href)
                ? 'bg-primary/20 text-primary border border-primary/30'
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
                  className="flex items-center gap-4 px-4 py-3 rounded-lg bg-gradient-to-r from-primary/20 to-purple-500/20 text-white border border-primary/30"
                >
                  <Upload className="w-5 h-5" />
                  <span className="font-medium">Upload Music</span>
                </Link>
              </div>

              <Link
                href="/settings"
                className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${isActive('/settings')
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
        <div className="p-4 border-t border-white/10 mt-4">
          {status === 'loading' ? (
            <div className="flex items-center justify-center py-4">
              <LoadingSpinner size="md" />
            </div>
          ) : session ? (
            <div className="space-y-3">
              <Link
                href="/profile"
                className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
              >
                {session.user?.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || 'User'}
                    className="w-10 h-10 rounded-full border-2 border-primary"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary">
                    <span className="text-primary font-bold">
                      {session.user?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {session.user?.name}
                  </p>
                  <p className="text-xs text-lightgray truncate">
                    View Profile
                  </p>
                </div>
              </Link>
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 disabled:opacity-50"
              >
                {signingOut ? (
                  <LoadingSpinner size="sm" className="text-red-400" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
                <span className="font-medium">{signingOut ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              disabled={signingIn}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-primary to-green-600 text-white font-medium disabled:opacity-50"
            >
              {signingIn ? (
                <LoadingSpinner size="sm" className="text-white" />
              ) : (
                <LogIn className="w-5 h-5" />
              )}
              <span>{signingIn ? 'Signing in...' : 'Sign In with Google'}</span>
            </button>
          )}
        </div>
      </div>
    </>
  )
}

// Bottom Navigation for Mobile
export function BottomNavigation() {
  const pathname = usePathname()
  const { data: session } = useSession()

  const navItems = [
    { name: 'Home', icon: Home, href: '/' },
    { name: 'Search', icon: Search, href: '/search' },
    { name: 'Library', icon: Library, href: '/library' },
    { name: 'Favorites', icon: Heart, href: '/favorites' },
  ]

  const isActive = (href: string) => pathname === href

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-lg border-t border-white/10 z-30 pb-safe">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all ${isActive(item.href)
                ? 'text-primary'
                : 'text-lightgray hover:text-white'
              }`}
          >
            <item.icon className={`w-6 h-6 ${isActive(item.href) ? 'scale-110' : ''}`} />
            <span className="text-xs font-medium">{item.name}</span>
          </Link>
        ))}
        {session && (
          <Link
            href="/upload"
            className="flex flex-col items-center gap-1 px-4 py-2 text-primary"
          >
            <div className="w-10 h-10 -mt-6 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/50">
              <Upload className="w-5 h-5 text-white" />
            </div>
          </Link>
        )}
      </div>
    </nav>
  )
}

// Desktop Sidebar (existing functionality, hidden on mobile)
export default function Sidebar() {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const toast = useToast()
  const [signingIn, setSigningIn] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const navItems = [
    { name: 'Home', icon: Home, href: '/' },
    { name: 'Search', icon: Search, href: '/search' },
    { name: 'Library', icon: Library, href: '/library' },
    { name: 'Favorites', icon: Heart, href: '/favorites' },
  ]

  const isActive = (href: string) => pathname === href

  const handleSignIn = async () => {
    setSigningIn(true)
    toast.info('Signing in...', 'Redirecting to Google')
    try {
      await signIn('google')
    } catch (error) {
      toast.error('Sign in failed', 'Please try again')
      setSigningIn(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    toast.info('Signing out...')
    try {
      await signOut()
      toast.success('Signed out successfully')
    } catch (error) {
      toast.error('Sign out failed', 'Please try again')
      setSigningOut(false)
    }
  }

  return (
    <div className="hidden lg:flex w-64 bg-black border-r border-white/10 flex-col">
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
            className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${isActive(item.href)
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
              className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${isActive('/settings')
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
        {status === 'loading' ? (
          <div className="flex items-center justify-center py-4">
            <LoadingSpinner size="md" />
          </div>
        ) : session ? (
          <div className="space-y-3">
            <Link
              href="/profile"
              className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
            >
              {session.user?.image ? (
                <img
                  src={session.user.image}
                  alt={session.user.name || 'User'}
                  className="w-10 h-10 rounded-full border-2 border-primary group-hover:border-green-400 transition-colors"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary group-hover:border-green-400 transition-colors">
                  <span className="text-primary font-bold">
                    {session.user?.name?.charAt(0) || 'U'}
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate group-hover:text-primary transition-colors">
                  {session.user?.name}
                </p>
                <p className="text-xs text-lightgray truncate">
                  View Profile
                </p>
              </div>
            </Link>
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-all disabled:opacity-50"
            >
              {signingOut ? (
                <LoadingSpinner size="sm" className="text-red-400" />
              ) : (
                <LogOut className="w-4 h-4" />
              )}
              <span className="font-medium">{signingOut ? 'Signing out...' : 'Sign Out'}</span>
            </button>
          </div>
        ) : (
          <button
            onClick={handleSignIn}
            disabled={signingIn}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-primary to-green-600 text-white font-medium hover:shadow-lg hover:shadow-primary/50 transition-all disabled:opacity-50"
          >
            {signingIn ? (
              <LoadingSpinner size="sm" className="text-white" />
            ) : (
              <LogIn className="w-5 h-5" />
            )}
            <span>{signingIn ? 'Signing in...' : 'Sign In with Google'}</span>
          </button>
        )}
      </div>
    </div>
  )
}
