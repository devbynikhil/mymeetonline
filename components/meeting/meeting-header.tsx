"use client"

import { Button } from "@/components/ui/button"
import { Info, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface MeetingHeaderProps {
  meetingId: string
  onInfoToggle: () => void
  isInfoOpen: boolean
}

export function MeetingHeader({ meetingId, onInfoToggle, isInfoOpen }: MeetingHeaderProps) {
  return (
    <header className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-semibold">Meeting</h1>
        <Badge variant="outline" className="text-xs">
          {meetingId}
        </Badge>
      </div>
      <Button variant="ghost" size="icon" onClick={onInfoToggle} className={isInfoOpen ? "text-primary" : ""}>
        {isInfoOpen ? <X className="h-5 w-5" /> : <Info className="h-5 w-5" />}
        <span className="sr-only">{isInfoOpen ? "Close meeting info" : "Show meeting info"}</span>
      </Button>
    </header>
  )
}
