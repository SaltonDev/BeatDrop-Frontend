"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle } from "lucide-react"

interface CleanupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function CleanupDialog({ open, onOpenChange, onConfirm }: CleanupDialogProps) {
  const [confirmText, setConfirmText] = useState("")
  const isValid = confirmText === "cleanup request"

  const handleConfirm = () => {
    if (isValid) {
      onConfirm()
      setConfirmText("")
    }
  }

  const handleCancel = () => {
    setConfirmText("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center border border-destructive/20">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <DialogTitle className="text-2xl">Cleanup All Requests</DialogTitle>
          </div>
          <DialogDescription className="text-base pt-2">
            This action will permanently delete all song requests from the database. This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="confirm-text" className="text-base">
              Type <span className="font-mono font-semibold text-foreground">cleanup request</span> to confirm
            </Label>
            <Input
              id="confirm-text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="cleanup request"
              className="font-mono"
              autoComplete="off"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleConfirm} disabled={!isValid} className="gap-2">
            Delete All Requests
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
