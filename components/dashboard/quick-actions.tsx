import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Video, Calendar, Users, Copy } from "lucide-react"
import Link from "next/link"

interface QuickActionsProps {
  className?: string
}

export function QuickActions({ className }: QuickActionsProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Start a meeting or schedule one for later</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Button className="w-full justify-start" asChild>
          <Link href="/meeting/new">
            <Video className="mr-2 h-4 w-4" />
            Start Instant Meeting
          </Link>
        </Button>
        <Button className="w-full justify-start" variant="outline" asChild>
          <Link href="/dashboard/schedule/new">
            <Calendar className="mr-2 h-4 w-4" />
            Schedule Meeting
          </Link>
        </Button>
        <Button className="w-full justify-start" variant="outline" asChild>
          <Link href="/dashboard/contacts">
            <Users className="mr-2 h-4 w-4" />
            Invite Contacts
          </Link>
        </Button>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Personal Meeting ID</span>
          </div>
        </div>
        <div className="flex items-center justify-between rounded-md border p-3">
          <div className="font-mono text-sm">meet-123-456-789</div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Copy className="h-4 w-4" />
            <span className="sr-only">Copy meeting ID</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
