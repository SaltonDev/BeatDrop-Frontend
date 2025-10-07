"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Music2, ArrowLeft, CheckCircle2 } from "lucide-react"
import Link from "next/link"

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate password reset email - replace with actual implementation
    await new Promise((resolve) => setTimeout(resolve, 1500))

    console.log("[v0] Password reset requested for:", email)
    setIsLoading(false)
    setIsSubmitted(true)
  }

  return (
    <Card className="border-border/50 shadow-2xl">
      <CardHeader className="space-y-4 text-center">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Music2 className="h-8 w-8 text-primary" />
          </div>
        </div>
        <div className="space-y-2">
          <CardTitle className="text-3xl font-bold tracking-tight text-balance">Reset Password</CardTitle>
          <CardDescription className="text-base text-muted-foreground text-pretty">
            {isSubmitted
              ? "Check your email for reset instructions"
              : "Enter the email you used when creating your account"}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {isSubmitted ? (
          <div className="space-y-6">
            <div className="flex flex-col items-center justify-center py-6 space-y-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm text-center text-muted-foreground text-pretty">
                If an account exists with <span className="font-medium text-foreground">{email}</span>, you will receive
                password reset instructions shortly.
              </p>
            </div>
            <Link href="/">
              <Button variant="outline" className="w-full h-11 text-base font-semibold bg-transparent">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 bg-input border-border/50 focus-visible:ring-primary"
                disabled={isLoading}
              />
            </div>

            <Button type="submit" className="w-full h-11 text-base font-semibold" disabled={isLoading}>
              {isLoading ? "Sending..." : "Send Reset Link"}
            </Button>

            <div className="text-center">
              <Link
                href="/"
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
              >
                <ArrowLeft className="h-3 w-3" />
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
