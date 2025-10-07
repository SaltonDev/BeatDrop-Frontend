"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Music2, CheckCircle2 } from "lucide-react"
import Link from "next/link"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const router = useRouter()

  // Safe localStorage function
  const saveAuthData = (token: string, user: any) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("access_token", token)
      localStorage.setItem("user_data", JSON.stringify(user))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMessage("")

    try {
      console.log("Sending login request...", { email, password })
      
      const res = await fetch("https://beatdrop-backend.onrender.com/api/auth/login", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      console.log("Response status:", res.status)
      console.log("Response headers:", res.headers)

      const text = await res.text()
      console.log("Raw response:", text)

      let data
      try {
        data = text ? JSON.parse(text) : {}
      } catch (parseError) {
        console.error("JSON parse error:", parseError)
        throw new Error("Invalid response from server")
      }

      console.log("Parsed data:", data)

      if (!res.ok) {
        throw new Error(data.error || `Login failed with status: ${res.status}`)
      }

      if (!data.access_token) {
        throw new Error("No access token received from server")
      }

      // Save token and user data
      saveAuthData(data.access_token, data.user)

      console.log("Login successful, token saved")
      setIsSubmitted(true)
      
      // Redirect to dashboard
      setTimeout(() => {
        router.push("/dashboard")
      }, 2000)
      
    } catch (err: any) {
      console.error("Login error details:", err)
      setErrorMessage(err.message || "An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (isSubmitted) {
    return (
      <Card className="border-border/50 shadow-2xl">
        <CardContent className="pt-12 pb-12">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold">Login Successful!</h3>
              <p className="text-muted-foreground">Redirecting to dashboard...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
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
          <CardTitle className="text-3xl font-bold tracking-tight text-balance">Beat Drop</CardTitle>
          <CardDescription className="text-base text-muted-foreground">
            Sign in to access your DJ dashboard
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email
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
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 bg-input border-border/50 focus-visible:ring-primary"
                disabled={isLoading}
              />
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600 text-center">{errorMessage}</p>
            </div>
          )}

          <Button type="submit" className="w-full h-11 text-base font-semibold" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>

          <div className="text-center">
            <Link
              href="/forgot-password"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              Forgot your password?
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}