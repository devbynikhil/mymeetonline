import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileVideo, Download, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Mock data for recordings
const recordings = [
  {
    id: "101",
    title: "Marketing Strategy Session",
    date: "2025-05-10T13:00:00Z",
    duration: 45,
    participants: 6,
    fileSize: "120 MB",
  },
  {
    id: "102",
    title: "Q2 Planning",
    date: "2025-05-09T10:30:00Z",
    duration: 90,
    participants: 12,
    fileSize: "250 MB",
  },
  {
    id: "103",
    title: "Design Review",
    date: "2025-05-08T15:00:00Z",
    duration: 60,
    participants: 4,
    fileSize: "180 MB",
  },
  {
    id: "104",
    title: "Client Onboarding",
    date: "2025-05-07T09:00:00Z",
    duration: 30,
    participants: 3,
    fileSize: "95 MB",
  },
  {
    id: "105",
    title: "Product Demo",
    date: "2025-05-06T14:00:00Z",
    duration: 45,
    participants: 8,
    fileSize: "130 MB",
  },
]

export function RecordingsList() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Meeting Recordings</CardTitle>
        <CardDescription>Access and manage your recorded meetings</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Recording</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Participants</TableHead>
              <TableHead>Size</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recordings.map((recording) => {
              const recordingDate = new Date(recording.date)
              const formattedDate = recordingDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })

              return (
                <TableRow key={recording.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="rounded-md bg-primary/10 p-2">
                        <FileVideo className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">{recording.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>{formattedDate}</TableCell>
                  <TableCell>{recording.duration} min</TableCell>
                  <TableCell>{recording.participants}</TableCell>
                  <TableCell>{recording.fileSize}</TableCell>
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
                        <DropdownMenuItem>
                          <FileVideo className="mr-2 h-4 w-4" />
                          Play Recording
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Share Recording</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive">
                          Delete Recording
                        </DropdownMenuItem>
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
