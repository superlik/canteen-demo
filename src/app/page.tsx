"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Loader2, Utensils, ChefHat } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Card, CardContent } from "@/components/ui/Card"

interface SessionUser {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string
}

interface SessionWithUser {
  user: SessionUser
  expires: string
}

export default function HomePage() {
  const { data: session, status } = useSession() as { data: SessionWithUser | null; status: string }
  const router = useRouter()

  useEffect(() => {
    if (status === "authenticated") {
      if (session?.user?.role === "STAFF" || session?.user?.role === "ADMIN") {
        router.push("/staff/dashboard")
      } else {
        router.push("/menu")
      }
    }
  }, [session, status, router])

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 text-primary-600">
            <Utensils className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-bold text-zinc-900">Canteen Demo</h1>
          <p className="mt-2 text-zinc-500">School canteen ordering system</p>
        </div>

        <div className="space-y-4">
          {status === "loading" ? (
            <Button className="w-full" size="lg" disabled>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Loading...
            </Button>
          ) : status === "unauthenticated" ? (
            <>
              <Button className="w-full" size="lg" onClick={() => router.push("/auth/signin")}>
                <Utensils className="h-5 w-5 mr-2" />
                Parent Portal
              </Button>
              <Button className="w-full" size="lg" variant="outline" onClick={() => router.push("/auth/signin?callbackUrl=/staff/dashboard")}>
                <ChefHat className="h-5 w-5 mr-2" />
                Staff Portal
              </Button>
            </>
          ) : (
            <Button className="w-full" size="lg" onClick={() => router.push(session?.user?.role === "STAFF" ? "/staff/dashboard" : "/menu")}>
              Continue to Portal
              {session?.user?.role === "STAFF" ? <ChefHat className="h-5 w-5 ml-2" /> : <Utensils className="h-5 w-5 ml-2" />}
            </Button>
          )}
        </div>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-zinc-500">
              Demo credentials (use any email with magic link):
            </p>
            <ul className="mt-2 space-y-1 text-sm text-zinc-600 text-left">
              <li><strong>parent@demo.com</strong> - Parent access</li>
              <li><strong>staff@demo.com</strong> - Staff access</li>
            </ul>
            <p className="mt-4 text-xs text-zinc-400">
              Note: Email magic links are simulated in development. Use any email address.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}