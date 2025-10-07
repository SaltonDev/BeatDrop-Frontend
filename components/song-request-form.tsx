"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Music, CheckCircle2 } from "lucide-react"

export function SongRequestForm() {
  const [songName, setSongName] = useState("")
  const [artist, setArtist] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate submission - replace with actual API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    console.log("[v0] Song request submitted:", { songName, artist })
    setIsLoading(false)
    setIsSubmitted(true)

    // Reset form after 3 seconds
    setTimeout(() => {
      setIsSubmitted(false)
      setSongName("")
      setArtist("")
    }, 3000)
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
              <h3 className="text-2xl font-bold text-balance">Request Submitted!</h3>
              <p className="text-muted-foreground text-balance">Your song request has been sent to the DJ</p>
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
            <Music className="h-8 w-8 text-primary" />
          </div>
        </div>
        <div className="space-y-2">
          <CardTitle className="text-3xl font-bold tracking-tight text-balance">Request a Song</CardTitle>
          <CardDescription className="text-base text-muted-foreground">
            Tell us what you want to hear next
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="songName" className="text-sm font-medium">
                Song Name
              </Label>
              <Input
                id="songName"
                type="text"
                placeholder="Enter song name"
                value={songName}
                onChange={(e) => setSongName(e.target.value)}
                required
                className="h-11 bg-input border-border/50 focus-visible:ring-primary"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="artist" className="text-sm font-medium">
                Artist
              </Label>
              <Input
                id="artist"
                type="text"
                placeholder="Enter artist name"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                required
                className="h-11 bg-input border-border/50 focus-visible:ring-primary"
                disabled={isLoading}
              />
            </div>
          </div>

          <Button type="submit" className="w-full h-11 text-base font-semibold" disabled={isLoading}>
            {isLoading ? "Submitting..." : "Submit Request"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
