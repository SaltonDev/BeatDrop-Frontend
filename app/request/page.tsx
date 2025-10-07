import { SongRequestForm } from "@/components/song-request-form"

export default function RequestPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-gradient-to-br from-background via-background to-muted/20">
      <div className="w-full max-w-md">
        <SongRequestForm />
      </div>
    </div>
  )
}
