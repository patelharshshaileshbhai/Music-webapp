'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import {
    ArrowLeft,
    Bell,
    Globe,
    Lock,
    Moon,
    Sun,
    Volume2,
    Save,
    Loader
} from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/components/Toast'

interface UserSettings {
    theme: 'light' | 'dark' | 'system'
    language: string
    notifications: boolean
    autoPlay: boolean
    defaultVolume: number
    privateProfile: boolean
}

export default function SettingsPage() {
    const { data: session, status } = useSession()
    const router = useRouter()
    const toast = useToast()
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [settings, setSettings] = useState<UserSettings>({
        theme: 'dark',
        language: 'en',
        notifications: true,
        autoPlay: true,
        defaultVolume: 80,
        privateProfile: false,
    })

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/api/auth/signin')
        }
    }, [status, router])

    useEffect(() => {
        // Load settings from localStorage
        const savedSettings = localStorage.getItem('userSettings')
        if (savedSettings) {
            setSettings(JSON.parse(savedSettings))
        }
    }, [])

    const handleSave = async () => {
        setSaving(true)
        try {
            // Save to localStorage
            localStorage.setItem('userSettings', JSON.stringify(settings))

            setSaved(true)
            toast.success('Settings saved!', 'Your preferences have been updated')
            setTimeout(() => setSaved(false), 2000)
        } catch (error) {
            console.error('Failed to save settings:', error)
            toast.error('Failed to save settings', 'Please try again')
        } finally {
            setSaving(false)
        }
    }

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (!session) {
        return null
    }

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="max-w-2xl mx-auto">
                {/* Back Button */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-lightgray hover:text-white transition-colors mb-6 sm:mb-8"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to Home</span>
                </Link>

                {/* Header */}
                <div className="mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display gradient-text mb-2">Settings</h1>
                    <p className="text-sm sm:text-base text-lightgray">
                        Customize your SoundWave experience
                    </p>
                </div>

                {/* Settings Sections */}
                <div className="space-y-4 sm:space-y-6">
                    {/* Appearance */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Moon className="w-5 h-5 text-primary" />
                            Appearance
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white font-medium">Theme</p>
                                    <p className="text-sm text-lightgray">Choose your preferred theme</p>
                                </div>
                                <div className="flex gap-2">
                                    {(['dark', 'light', 'system'] as const).map((theme) => (
                                        <button
                                            key={theme}
                                            onClick={() => setSettings({ ...settings, theme })}
                                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${settings.theme === theme
                                                ? 'bg-primary text-white'
                                                : 'bg-white/5 text-lightgray hover:bg-white/10'
                                                }`}
                                        >
                                            {theme === 'dark' && <Moon className="w-4 h-4 inline mr-1" />}
                                            {theme === 'light' && <Sun className="w-4 h-4 inline mr-1" />}
                                            {theme.charAt(0).toUpperCase() + theme.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Playback */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Volume2 className="w-5 h-5 text-primary" />
                            Playback
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white font-medium">Auto-play</p>
                                    <p className="text-sm text-lightgray">Automatically play next song</p>
                                </div>
                                <button
                                    onClick={() => setSettings({ ...settings, autoPlay: !settings.autoPlay })}
                                    className={`w-12 h-6 rounded-full transition-all ${settings.autoPlay ? 'bg-primary' : 'bg-white/20'
                                        }`}
                                >
                                    <div className={`w-5 h-5 bg-white rounded-full transition-transform ${settings.autoPlay ? 'translate-x-6' : 'translate-x-0.5'
                                        }`} />
                                </button>
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white font-medium">Default Volume</p>
                                    <p className="text-sm text-lightgray">{settings.defaultVolume}%</p>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={settings.defaultVolume}
                                    onChange={(e) => setSettings({ ...settings, defaultVolume: Number(e.target.value) })}
                                    className="w-32 h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Notifications */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Bell className="w-5 h-5 text-primary" />
                            Notifications
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white font-medium">Push Notifications</p>
                                    <p className="text-sm text-lightgray">Receive notifications about new music</p>
                                </div>
                                <button
                                    onClick={() => setSettings({ ...settings, notifications: !settings.notifications })}
                                    className={`w-12 h-6 rounded-full transition-all ${settings.notifications ? 'bg-primary' : 'bg-white/20'
                                        }`}
                                >
                                    <div className={`w-5 h-5 bg-white rounded-full transition-transform ${settings.notifications ? 'translate-x-6' : 'translate-x-0.5'
                                        }`} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Privacy */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Lock className="w-5 h-5 text-primary" />
                            Privacy
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white font-medium">Private Profile</p>
                                    <p className="text-sm text-lightgray">Hide your profile from other users</p>
                                </div>
                                <button
                                    onClick={() => setSettings({ ...settings, privateProfile: !settings.privateProfile })}
                                    className={`w-12 h-6 rounded-full transition-all ${settings.privateProfile ? 'bg-primary' : 'bg-white/20'
                                        }`}
                                >
                                    <div className={`w-5 h-5 bg-white rounded-full transition-transform ${settings.privateProfile ? 'translate-x-6' : 'translate-x-0.5'
                                        }`} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Language */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Globe className="w-5 h-5 text-primary" />
                            Language
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white font-medium">Display Language</p>
                                    <p className="text-sm text-lightgray">Select your preferred language</p>
                                </div>
                                <select
                                    value={settings.language}
                                    onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                >
                                    <option value="en">English</option>
                                    <option value="es">Español</option>
                                    <option value="fr">Français</option>
                                    <option value="de">Deutsch</option>
                                    <option value="hi">हिंदी</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="mt-8">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="w-full py-4 bg-gradient-to-r from-primary to-green-600 rounded-xl text-white font-semibold text-lg disabled:opacity-50 hover:shadow-lg hover:shadow-primary/50 transition-all flex items-center justify-center gap-3"
                    >
                        {saving ? (
                            <>
                                <Loader className="w-5 h-5 animate-spin" />
                                <span>Saving...</span>
                            </>
                        ) : saved ? (
                            <>
                                <Save className="w-5 h-5" />
                                <span>Saved!</span>
                            </>
                        ) : (
                            <>
                                <Save className="w-5 h-5" />
                                <span>Save Settings</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}
