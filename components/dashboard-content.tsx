"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Music2, ThumbsUp, Play, LogOut, Trash2, Settings, Radio, Loader2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { CleanupDialog } from "@/components/cleanup-dialog"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { io, Socket } from "socket.io-client"

interface SongRequest {
  id: number
  song_name: string
  artist_name: string
  created_at: string
  played: boolean | null
  normalized_song: string | null
  normalized_artist: string | null
  vote_count: number
}

export function DashboardContent() {
  const [requests, setRequests] = useState<SongRequest[]>([])
  const [showCleanupDialog, setShowCleanupDialog] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [socket, setSocket] = useState<Socket | null>(null)
  const router = useRouter()

  // Fetch initial song requests
  const fetchSongRequests = async () => {
    try {
      const token = localStorage.getItem("access_token")
      if (!token) {
        router.push("/")
        return
      }

      const response = await fetch("https://beatdrop-backend.onrender.com/api/songs/requests", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch songs: ${response.status}`)
      }

      const data = await response.json()
      
      // Ensure data is an array
      if (Array.isArray(data)) {
        setRequests(data)
      } else if (data && Array.isArray(data.requests)) {
        // If response has requests property
        setRequests(data.requests)
      } else if (data && Array.isArray(data.data)) {
        // If response has data property
        setRequests(data.data)
      } else {
        // If response is not an array, set empty array
        console.warn("API response is not an array:", data)
        setRequests([])
      }
      
      setError(null)
    } catch (err) {
      console.error("Error fetching song requests:", err)
      setError("Failed to load song requests")
      setRequests([]) // Set to empty array on error
    } finally {
      setIsLoading(false)
    }
  }

  // Mark song as played
  const handleMarkAsPlayed = async (id: number) => {
    try {
      const token = localStorage.getItem("access_token")
      if (!token) return

      const response = await fetch(`https://beatdrop-backend.onrender.com/api/songs/requests/${id}/played`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        setRequests(prev => prev.map(req => 
          req.id === id ? { ...req, played: true } : req
        ))
      }
    } catch (err) {
      console.error("Error marking song as played:", err)
    }
  }

// Cleanup all requests
const handleCleanup = async () => {
  try {
    const token = localStorage.getItem("access_token")
    if (!token) return

    const response = await fetch("https://beatdrop-backend.onrender.com/api/songs/cleanup", {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      setRequests([])
      console.log("All requests cleaned up successfully")
    } else {
      const errorData = await response.json()
      console.error("Cleanup failed:", errorData)
    }
  } catch (err) {
    console.error("Error cleaning up requests:", err)
  } finally {
    setShowCleanupDialog(false)
  }
}

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("user_data")
    if (socket) {
      socket.disconnect()
    }
    router.push("/")
  }

  // Initialize Socket.IO connection and fetch data
 // Initialize Socket.IO connection and fetch data
useEffect(() => {
  // Check authentication first
  const token = localStorage.getItem("access_token")
  if (!token) {
    router.push("/login")
    return
  }

  // Fetch initial data
  fetchSongRequests()

  // Setup Socket.IO connection
  const newSocket = io("https://beatdrop-backend.onrender.com", {
    transports: ["websocket", "polling"]
  })

  newSocket.on("connect", () => {
    console.log("Connected to realtime server")
  })

  newSocket.on("song_requests_update", (payload) => {
    console.log("Realtime update received:", payload)
    
    // Handle cleanup action specifically
    if (payload.action === 'cleanup' || payload.eventType === 'CLEANUP') {
      setRequests([])
      return
    }
    
    // Handle different types of realtime updates with safety checks
    if (payload.eventType === "INSERT" && payload.new) {
      setRequests(prev => [payload.new, ...(prev || [])])
    } else if (payload.eventType === "UPDATE" && payload.new) {
      setRequests(prev => (prev || []).map(req => 
        req.id === payload.new.id ? payload.new : req
      ))
    } else if (payload.eventType === "DELETE") {
      // Safe deletion - only if payload.old exists and has id
      if (payload.old && payload.old.id) {
        setRequests(prev => (prev || []).filter(req => req.id !== payload.old.id))
      }
    }
  })

  newSocket.on("disconnect", () => {
    console.log("Disconnected from realtime server")
  })

  newSocket.on("error", (error) => {
    console.error("Socket error:", error)
  })

  setSocket(newSocket)

  // Cleanup on unmount
  return () => {
    newSocket.disconnect()
  }
}, [router])

  // Safe sorting - ensure requests is always an array
  const sortedRequests = Array.isArray(requests) 
    ? [...requests].sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))
    : []

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 max-w-7xl flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading song requests...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-5">
          <div className="relative h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent flex items-center justify-center border border-primary/30 shadow-lg shadow-primary/20">
            <Radio className="h-8 w-8 text-primary" />
            <div className="absolute inset-0 rounded-2xl bg-primary/5 blur-xl" />
          </div>
          <div>
            <h1 className="text-5xl font-bold tracking-tight text-balance bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Beat Drop
            </h1>
            <p className="text-muted-foreground text-lg mt-1">DJ Control Center</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/settings">
            <Button
              variant="outline"
              className="gap-2 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Button>
          </Link>
          <Button
            variant="outline"
            className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive/50 transition-all bg-transparent"
            onClick={() => setShowCleanupDialog(true)}
          >
            <Trash2 className="h-4 w-4" />
            Cleanup
          </Button>
          <Button
            variant="outline"
            className="gap-2 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
          <p className="text-destructive text-center">{error}</p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3 mb-10">
        <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 shadow-lg hover:shadow-xl hover:shadow-primary/5 transition-all">
          <CardHeader className="pb-3">
            <CardDescription className="text-muted-foreground/80">Total Requests</CardDescription>
            <CardTitle className="text-5xl font-bold bg-gradient-to-br from-primary to-primary/70 bg-clip-text text-transparent">
              {sortedRequests.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 shadow-lg hover:shadow-xl hover:shadow-chart-2/5 transition-all">
          <CardHeader className="pb-3">
            <CardDescription className="text-muted-foreground/80">Played</CardDescription>
            <CardTitle className="text-5xl font-bold bg-gradient-to-br from-chart-2 to-chart-2/70 bg-clip-text text-transparent">
              {sortedRequests.filter((r) => r.played).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 shadow-lg hover:shadow-xl hover:shadow-chart-3/5 transition-all">
          <CardHeader className="pb-3">
            <CardDescription className="text-muted-foreground/80">Pending</CardDescription>
            <CardTitle className="text-5xl font-bold bg-gradient-to-br from-chart-3 to-chart-3/70 bg-clip-text text-transparent">
              {sortedRequests.filter((r) => !r.played).length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 shadow-xl">
        <CardHeader className="border-b border-border/50 bg-gradient-to-r from-card to-card/80">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
              <Music2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-2xl">Song Requests</CardTitle>
              <CardDescription className="text-muted-foreground/80">
                Manage and track all song requests from your audience
                {socket?.connected && (
                  <Badge variant="secondary" className="ml-2 bg-green-500/20 text-green-600 border-green-500/30">
                    Live
                  </Badge>
                )}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {sortedRequests.length === 0 ? (
            <div className="text-center py-12">
              <Music2 className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground">
                {error ? "Failed to load requests" : "No song requests yet"}
              </h3>
              <p className="text-sm text-muted-foreground/70 mt-1">
                {error 
                  ? "Please check your connection and try again" 
                  : "Song requests from your audience will appear here in real-time"
                }
              </p>
              {error && (
                <Button onClick={fetchSongRequests} className="mt-4">
                  Try Again
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {sortedRequests.map((request) => (
                <div
                  key={request.id}
                  className="group flex items-center justify-between p-5 rounded-xl border border-border/50 bg-gradient-to-r from-card to-card/80 hover:from-primary/5 hover:to-primary/[0.02] hover:border-primary/30 transition-all duration-300 shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center gap-5 flex-1">
                    <div className="relative h-14 w-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/20 shrink-0 group-hover:border-primary/40 transition-all">
                      <Music2 className="h-6 w-6 text-primary" />
                      <div className="absolute inset-0 rounded-xl bg-primary/5 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg truncate text-foreground group-hover:text-primary transition-colors">
                        {request.song_name}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">{request.artist_name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
                      <ThumbsUp className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-primary" title="Times requested">
                        {request.vote_count || 0}
                      </span>
                    </div>

                    <div className="text-sm text-muted-foreground min-w-[110px] text-right">
                      {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
                    </div>

                    {request.played ? (
                      <Badge
                        variant="secondary"
                        className="min-w-[100px] justify-center bg-chart-2/20 text-chart-2 border-chart-2/30 hover:bg-chart-2/30"
                      >
                        Played
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleMarkAsPlayed(request.id)}
                        className="gap-2 min-w-[130px] bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                      >
                        <Play className="h-4 w-4" />
                        Mark Played
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <CleanupDialog open={showCleanupDialog} onOpenChange={setShowCleanupDialog} onConfirm={handleCleanup} />
    </div>
  )
}