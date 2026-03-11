"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LinderLogo } from "./linder-logo"
import { 
  LayoutDashboard, 
  Upload, 
  Flame, 
  ListTodo, 
  Archive,
  Menu,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useMemo } from "react"
import { useJobStore } from "@/lib/store"

const navItems = [
  { href: "/", label: "战报", icon: LayoutDashboard },
  { href: "/import", label: "找对象", icon: Upload },
  { href: "/swipe", label: "约一约", icon: Flame },
  { href: "/to-apply", label: "心动清单", icon: ListTodo },
  { href: "/applied", label: "已撩", icon: Archive },
]

export function Navigation() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const jobs = useJobStore((state) => state.jobs)
  
  const stats = useMemo(() => {
    const newCount = jobs.filter(j => j.status === 'new').length
    return {
      newJobs: newCount,
      toApply: jobs.filter(j => j.status === 'liked').length,
      applied: jobs.filter(j => j.status === 'applied').length,
    }
  }, [jobs])

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-64 flex-col bg-card border-r border-border p-6">
        <Link href="/" className="mb-8">
          <LinderLogo size="lg" />
        </Link>
        
        <div className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            const badge = item.href === "/swipe" ? stats.newJobs : 
                         item.href === "/to-apply" ? stats.toApply : 
                         item.href === "/applied" ? stats.applied : null
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                  "hover:bg-secondary",
                  isActive && "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
                {badge !== null && badge > 0 && (
                  <span className={cn(
                    "ml-auto text-xs font-bold px-2 py-0.5 rounded-full",
                    isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary/10 text-primary"
                  )}>
                    {badge}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
        
        <div className="mt-auto pt-6 border-t border-border">
          <p className="text-sm text-muted-foreground text-center">
            你的下一段缘分，就差一次右滑
          </p>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/">
            <LinderLogo size="sm" />
          </Link>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
        
        {mobileMenuOpen && (
          <div className="absolute top-full left-0 right-0 bg-card border-b border-border shadow-lg">
            <div className="flex flex-col p-4 gap-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon
                const badge = item.href === "/swipe" ? stats.newJobs : 
                             item.href === "/to-apply" ? stats.toApply : 
                             item.href === "/applied" ? stats.applied : null
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                      "hover:bg-secondary",
                      isActive && "bg-primary text-primary-foreground hover:bg-primary/90"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                    {badge !== null && badge > 0 && (
                      <span className={cn(
                        "ml-auto text-xs font-bold px-2 py-0.5 rounded-full",
                        isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary/10 text-primary"
                      )}>
                        {badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </nav>
    </>
  )
}
