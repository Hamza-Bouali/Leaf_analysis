'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Navbar() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const toggleTheme = () => {
    if (!mounted) return
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const isDark = mounted && resolvedTheme === 'dark'

  const [apiStatus, setApiStatus] = useState<'online' | 'offline'>('online')

  useEffect(() => {
    const checkAPIHealth = async () => {
      try {
        const response = await fetch('https://alive-cheetah-precisely.ngrok-free.app/classes')
        setApiStatus(response.ok ? 'online' : 'offline')
      } catch {
        setApiStatus('offline')
      }
    }

    checkAPIHealth()
    const interval = setInterval(checkAPIHealth, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <nav className="border-b bg-card">
      <div className="flex items-center justify-between px-8 py-4">
        <div className="flex items-center gap-3">
          <div className="text-2xl font-bold text-primary">☕ Coffee Leaf AI</div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                apiStatus === 'online' ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span className="text-sm text-muted-foreground">
              {apiStatus === 'online' ? '🟢 API Online' : '🔴 API Offline'}
            </span>
          </div>

          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-lg"
            >
              {isDark ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
          )}
        </div>
      </div>
    </nav>
  )
}
