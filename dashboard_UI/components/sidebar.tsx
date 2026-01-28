'use client'

import { LayoutDashboard, ImageIcon, Palette, TrendingUp, Activity } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  currentPage: 'analyze' | 'classes' | 'severity' | 'health'
  onPageChange: (page: 'analyze' | 'classes' | 'severity' | 'health') => void
}

export function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  const menuItems = [
    {
      id: 'analyze',
      label: 'Analyze Image',
      icon: ImageIcon,
    },
    {
      id: 'classes',
      label: 'Class Mapping',
      icon: Palette,
    },
    {
      id: 'severity',
      label: 'Severity Analytics',
      icon: TrendingUp,
    },
    {
      id: 'health',
      label: 'API Health',
      icon: Activity,
    },
  ]

  return (
    <aside className="w-64 border-r bg-sidebar flex flex-col">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-sidebar-foreground">Dashboard</h2>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentPage === item.id
          return (
            <Button
              key={item.id}
              variant={isActive ? 'default' : 'ghost'}
              className="w-full justify-start gap-3"
              onClick={() => onPageChange(item.id as any)}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Button>
          )
        })}
      </nav>

      <div className="p-4 border-t text-xs text-sidebar-foreground/60">
        <p>Coffee Leaf Disease Analysis Platform</p>
      </div>
    </aside>
  )
}
