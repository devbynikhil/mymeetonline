import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar, MoreHorizontal, Video } from "lucide-react"
import Link from "next/link"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Mock data for meetings
const meetings = [
  {
    id: "1",
    title: "Weekly Team Standup",
    date: "2025-05-13T09:00:00Z",
    duration: 30,
    participants: 8,
    status: "upcoming",
  },
  {
    id: "2",
    title: "Product Review",
    date: "2025-05-14T14:30:00Z",
    duration: 60,
    participants: 5,
    status: "upcoming",
  },
  {
    id: "3",
    title: "Client Presentation",
    date: "2025-05-15T11:00:00Z",
    duration: 45,
    participants: 12,
    status: "upcoming",
  },
  {
    id: "101",
    title: "Marketing Strategy Session",
    date: "2025-05-10T13:00:00Z",
    duration: 45,
    participants: 6,
    status: "completed",
  },
  {
    id: "102",
    title: "Q2 Planning",
    date: "2025-05-09T10:30:00Z",
    duration: 90,
    participants: 12,
    status: "completed",
  },
]

export function MeetingList() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>All Meetings</CardTitle>
            <CardDescription>View and manage all your scheduled meetings</CardDescription>
          </div>
          <Button asChild>
            <Link href="/dashboard/schedule/new">
              <Calendar className="mr-2 h-4 w-4" />
              Schedule New
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Meeting</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Participants</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {meetings.map((meeting) => {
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
                <TableRow key={meeting.id}>
                  <TableCell className="font-medium">{meeting.title}</TableCell>
                  <TableCell>
                    {formattedDate} at {formattedTime}
                  </TableCell>
                  <TableCell>{meeting.duration} min</TableCell>
                  <TableCell>{meeting.participants}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        meeting.status === "upcoming"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                          : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      }`}
                    >
                      {meeting.status === "upcoming" ? "Upcoming" : "Completed"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        {meeting.status === "upcoming" ? (
                          <>
                            <DropdownMenuItem asChild>
                              <Link href={`/meeting/${meeting.id}`}>
                                <Video className="mr-2 h-4 w-4" />
                                Join Meeting
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Calendar className="mr-2 h-4 w-4" />
                              Edit Meeting
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                              Cancel Meeting
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <>
                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/recordings/${meeting.id}`}>View Recording</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>Download Transcript</DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" size="sm" disabled>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled>
          Next
        </Button>
      </CardFooter>
    </Card>
  )
}
