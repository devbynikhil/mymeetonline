import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { MeetingList } from "@/components/dashboard/meeting-list"
import { getServerSession } from "next-auth/next"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export default async function MeetingsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/login")
  }

  return (
    <DashboardShell>
      <DashboardHeader heading="Meetings" text="View and manage all your scheduled meetings." />
      <div className="grid gap-8">
        <MeetingList />
      </div>
    </DashboardShell>
  )
}
