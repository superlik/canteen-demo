"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { Suspense } from "react"
import { Mail, Zap, User, ChefHat, Shield } from "lucide-react"

function SignInForm() {
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl") || "/menu"
  const error = searchParams.get("error")
  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true"
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    
    setLoading(true)
    setMessage("")
    
    try {
      const result = await signIn("email", {
        email,
        callbackUrl,
        redirect: false,
      })
      
      if (result?.error) {
        setMessage("Failed to send magic link. Please try again.")
      } else {
        setMessage("Magic link sent! Check your email.")
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async (role: "parent" | "staff" | "admin") => {
    const demoEmails = {
      parent: "parent@demo.com",
      staff: "staff@demo.com",
      admin: "admin@demo.com",
    }
    
    setLoading(true)
    setMessage("")
    
    try {
      const result = await signIn("demo", {
        email: demoEmails[role],
        role: role === "parent" ? "PARENT" : role === "staff" ? "STAFF" : "ADMIN",
        callbackUrl,
        redirect: false,
      })
      
      if (result?.error) {
        setMessage("Demo login failed. Please try again.")
      } else if (result?.ok) {
        window.location.href = callbackUrl
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Sign in to Canteen Demo</CardTitle>
          <CardDescription>
            {isDemoMode ? "Instant demo access - no email required" : "Enter your email to receive a magic link"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isDemoMode && (
            <div className="space-y-3 mb-6">
              <Button
                className="w-full"
                size="lg"
                variant="primary"
                onClick={() => handleDemoLogin("parent")}
                disabled={loading}
                isLoading={loading}
              >
                <User className="h-5 w-5 mr-2" />
                Continue as Parent
              </Button>
              <Button
                className="w-full"
                size="lg"
                variant="secondary"
                onClick={() => handleDemoLogin("staff")}
                disabled={loading}
                isLoading={loading}
              >
                <ChefHat className="h-5 w-5 mr-2" />
                Continue as Staff
              </Button>
              <Button
                className="w-full"
                size="lg"
                variant="outline"
                onClick={() => handleDemoLogin("admin")}
                disabled={loading}
                isLoading={loading}
              >
                <Shield className="h-5 w-5 mr-2" />
                Continue as Admin
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-zinc-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase text-zinc-400">
                  <span className="bg-white px-2">Or use email</span>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg">
                {error === "Configuration" ? "Email sign in is not configured." : "An error occurred. Please try again."}
              </div>
            )}
            {message && (
              <div className="p-3 text-sm text-green-600 bg-green-50 rounded-lg">
                {message}
              </div>
            )}
            <Input
              type="email"
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isDemoMode ? "Or enter any email for magic link" : "parent@school.nz"}
              required
              autoComplete="email"
              disabled={loading}
            />
            <Button type="submit" className="w-full" size="lg" isLoading={loading}>
              <Mail className="h-5 w-5 mr-2" />
              Send Magic Link
            </Button>
          </form>
          
          <div className="mt-6 pt-6 border-t border-zinc-200">
            <p className="text-sm text-zinc-500 text-center">
              Demo accounts:
            </p>
            <ul className="mt-2 space-y-1 text-sm text-zinc-600">
              <li><strong>parent@demo.com</strong> - Parent access</li>
              <li><strong>staff@demo.com</strong> - Staff access</li>
              <li><strong>admin@demo.com</strong> - Admin access</li>
            </ul>
            {isDemoMode && (
              <p className="mt-4 text-xs text-zinc-400 text-center">
                DEMO_MODE: Instant login with buttons above
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>}>
      <SignInForm />
    </Suspense>
  )
}