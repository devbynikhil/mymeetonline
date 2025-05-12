import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock, Users, Video } from "lucide-react"
import Link from "next/link"

interface UpcomingMeetingsProps {
  className?: string
}

// Mock data for upcoming meetings
const upcomingMeetings = [
  {
    id: "1",
    title: "Weekly Team Standup",
    date: "2025-05-13T09:00:00Z",
    participants: 8,
  },
  {
    id: "2",
    title: "Product Review",
    date: "2025-05-14T14:30:00Z",
    participants: 5,
  },
  {
    id: "3",
    title: "Client Presentation",
    date: "2025-05-15T11:00:00Z",
    participants: 12,
  },
]

export function UpcomingMeetings({ className }: UpcomingMeetingsProps) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Upcoming Meetings</CardTitle>
          <CardDescription>Your scheduled meetings for the next 7 days</CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/meetings">View all</Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {upcomingMeetings.length > 0 ? (
            upcomingMeetings.map((meeting) => {
              const meetingDate = new Date(meeting.date)
              const formattedDate = meetingDate.toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })
              const formattedTime = meetingDate.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              })

              return (
                <div key={meeting.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-1">
                    <h4 className="font-medium">{meeting.title}</h4>
                    <div className="flex flex-col sm:flex-row sm:items-center text-sm text-muted-foreground gap-2 sm:gap-4">
                      <div className="flex items-center">
                        <Calendar className="mr-1 h-3 w-3" />
                        {formattedDate}
                      </div>
                      <div className="flex items-center">
                        <Clock className="mr-1 h-3 w-3" />
                        {formattedTime}
                      </div>
                      <div className="flex items-center">
                        <Users className="mr-1 h-3 w-3" />
                        {meeting.participants} participants
                      </div>
                    </div>
                  </div>
                  <Button size="sm" asChild>
                    <Link href={`/meeting/${meeting.id}`}>
                      <Video className="mr-2 h-4 w-4" />
                      Join
                    </Link>
                  </Button>
                </div>
              )
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No upcoming meetings</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">Schedule a meeting to see it here</p>
              <Button asChild>
                <Link href="/dashboard/schedule/new">Schedule Meeting</Link>
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
