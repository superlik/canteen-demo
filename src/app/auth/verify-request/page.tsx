import { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { Mail, Loader2, CheckCircle } from "lucide-react"

export const metadata: Metadata = {
  title: "Check Your Email - Canteen Demo",
}

export default function VerifyRequestPage() {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-600">
            <Mail className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl">Check Your Email</CardTitle>
          <CardDescription>We've sent a magic link to sign you in</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center text-zinc-600">
            <p>The link will expire in 24 hours.</p>
            <p className="mt-2">If you don't see it, check your spam folder.</p>
          </div>
          
          <div className="p-4 bg-zinc-50 rounded-lg">
            <div className="flex items-center gap-3 text-zinc-600">
              <Loader2 className="h-5 w-5 animate-spin text-primary-600" />
              <span>Waiting for email...</span>
            </div>
          </div>
          
          <Link href="/auth/signin">
            <Button variant="outline" className="w-full">
              Resend Email
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}