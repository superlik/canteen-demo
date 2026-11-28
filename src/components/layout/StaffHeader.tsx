"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/Button"
import { LayoutDashboard, ListChecks, LogOut, Menu, X, ChefHat } from "lucide-react"
import { useState } from "react"

export function StaffHeader() {
  const { data: session } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigation = [
    { name: "Dashboard", href: "/staff/dashboard", icon: LayoutDashboard },
    { name: "Orders", href: "/staff/orders", icon: ListChecks },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8" aria-label="Staff navigation">
        <div className="flex items-center gap-8">
          <Link href="/staff/dashboard" className="flex items-center gap-2 text-xl font-bold text-primary-600" aria-label="Staff Dashboard Home">
            <ChefHat className="h-6 w-6" aria-hidden="true" />
            Staff Portal
          </Link>
          
          <div className="hidden md:flex md:gap-6">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-primary-600 transition-colors"
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex sm:items-center sm:gap-3">
            <span className="text-sm text-zinc-600">{session?.user?.name || session?.user?.email}</span>
            <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">Staff</span>
            <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/auth/signin" })}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Sign out</span>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu-staff"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div id="mobile-menu-staff" className="md:hidden border-t border-zinc-200 py-4">
          <div className="flex flex-col gap-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 text-base font-medium text-zinc-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                <item.icon className="h-5 w-5" aria-hidden="true" />
                {item.name}
              </Link>
            ))}
            <Button variant="outline" className="w-full justify-start" onClick={() => signOut({ callbackUrl: "/auth/signin" })}>
              <LogOut className="h-4 w-4 mr-2" aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}