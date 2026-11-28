"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { AlertCircle, ArrowLeft } from "lucide-react"
import { Suspense } from "react"

function AuthErrorForm() {
  const searchParams = useSearchParams()
  const error = searchParams.get("error") || "An unknown error occurred"

  const errorMessages: Record<string, string> = {
    Configuration: "There is a problem with the server configuration. Please contact support.",
    AccessDenied: "Access was denied. You may not have permission to sign in.",
    Verification: "The verification link may have expired or already been used.",
    OAuthSignin: "Error starting the OAuth sign in process.",
    OAuthCallback: "Error in the OAuth callback handler.",
    OAuthCreateAccount: "Could not create OAuth account.",
    EmailCreateAccount: "Could not create email account.",
    Callback: "Error in the OAuth callback handler.",
    OAuthAccountNotLinked: "This email is already associated with another account.",
    EmailSignin: "Error sending the email sign in link.",
    CredentialsSignin: "Sign in failed. Check your credentials.",
    SessionRequired: "Please sign in to access this page.",
    Default: "An authentication error occurred. Please try again.",
  }

  const message = errorMessages[error] || errorMessages.Default

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertCircle className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl">Authentication Error</CardTitle>
          <CardDescription className="text-red-600">{message}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Link href="/auth/signin">
            <Button className="w-full" size="lg">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </Link>
          
          <details className="text-sm text-zinc-500">
            <summary className="cursor-pointer">Technical Details</summary>
            <pre className="mt-2 p-3 bg-zinc-100 rounded text-xs overflow-auto">
              Error: {error}
            </pre>
          </details>
        </CardContent>
      </Card>
    </div>
  )
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>}>
      <AuthErrorForm />
    </Suspense>
  )
}