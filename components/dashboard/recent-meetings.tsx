import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileVideo, Clock, Users, ExternalLink } from "lucide-react"
import Link from "next/link"

// Mock data for recent meetings
const recentMeetings = [
  {
    id: "101",
    title: "Marketing Strategy Session",
    date: "2025-05-10T13:00:00Z",
    duration: 45,
    participants: 6,
    recordingUrl: "/dashboard/recordings/101",
  },
  {
    id: "102",
    title: "Q2 Planning",
    date: "2025-05-09T10:30:00Z",
    duration: 90,
    participants: 12,
    recordingUrl: "/dashboard/recordings/102",
  },
  {
    id: "103",
    title: "Design Review",
    date: "2025-05-08T15:00:00Z",
    duration: 60,
    participants: 4,
    recordingUrl: "/dashboard/recordings/103",
  },
]

export function RecentMeetings() {
  return (
    <Card className="mt-6">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Meetings</CardTitle>
          <CardDescription>Your past meetings with recordings</CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/recordings">View all recordings</Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentMeetings.map((meeting) => {
            const meetingDate = new Date(meeting.date)
            const formattedDate = meetingDate.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
            const formattedTime = meetingDate.toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })

            return (
              <div
                key={meeting.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4"
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-md bg-primary/10 p-2">
                    <FileVideo className="h-5 w-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-medium">{meeting.title}</h4>
                    <div className="flex flex-col sm:flex-row sm:items-center text-sm text-muted-foreground gap-2 sm:gap-4">
                      <div>
                        {formattedDate} at {formattedTime}
                      </div>
                      <div className="flex items-center">
                        <Clock className="mr-1 h-3 w-3" />
                        {meeting.duration} min
                      </div>
                      <div className="flex items-center">
                        <Users className="mr-1 h-3 w-3" />
                        {meeting.participants} participants
                      </div>
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="sm:self-center" asChild>
                  <Link href={meeting.recordingUrl}>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View Recording
                  </Link>
                </Button>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
