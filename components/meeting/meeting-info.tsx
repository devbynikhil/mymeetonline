"use client"

import { Button } from "@/components/ui/button"
import { Copy, Users } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Participant {
  id: string
  name: string
  isSelf: boolean
  isMuted: boolean
  isVideoOn: boolean
  isScreenSharing: boolean
  isHandRaised: boolean
}

interface MeetingInfoProps {
  meetingId: string
  participants: Participant[]
  onClose: () => void
}

export function MeetingInfo({ meetingId, participants, onClose }: MeetingInfoProps) {
  const { toast } = useToast()

  const copyMeetingId = () => {
    navigator.clipboard.writeText(meetingId)
    toast({
      title: "Meeting ID copied",
      description: "The meeting ID has been copied to your clipboard.",
    })
  }

  const copyMeetingLink = () => {
    const link = `${window.location.origin}/meeting/${meetingId}`
    navigator.clipboard.writeText(link)
    toast({
      title: "Meeting link copied",
      description: "The meeting link has been copied to your clipboard.",
    })
  }

  return (
    <div className="w-full border-b bg-muted/30 p-4">
      <div className="flex flex-col space-y-4">
        <div>
          <h2 className="text-lg font-semibold mb-2">Meeting Information</h2>
          <div className="grid gap-2">
            <div className="flex items-center justify-between rounded-md border bg-background p-2">
              <div className="text-sm">
                <span className="text-muted-foreground">Meeting ID: </span>
                <span className="font-medium">{meetingId}</span>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyMeetingId}>
                <Copy className="h-4 w-4" />
                <span className="sr-only">Copy meeting ID</span>
              </Button>
            </div>
            <div className="flex items-center justify-between rounded-md border bg-background p-2">
              <div className="text-sm truncate max-w-[calc(100%-40px)]">
                <span className="text-muted-foreground">Meeting Link: </span>
                <span className="font-medium">{`${window.location.origin}/meeting/${meetingId}`}</span>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyMeetingLink}>
                <Copy className="h-4 w-4" />
                <span className="sr-only">Copy meeting link</span>
              </Button>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center mb-2">
            <Users className="mr-2 h-4 w-4" />
            <h3 className="text-lg font-semibold">Participants ({participants.length})</h3>
          </div>
          <ScrollArea className="h-[120px]">
            <div className="space-y-2">
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className="flex items-center justify-between rounded-md border bg-background p-2"
                >
                  <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium mr-2">
                      {participant.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-medium">
                        {participant.name} {participant.isSelf && "(You)"}
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground">
                        {participant.isMuted && <span>Muted</span>}
                        {participant.isHandRaised && <span className="ml-2">Hand Raised</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}
