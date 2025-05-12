import { getServerSession } from "next-auth/next"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { UpcomingMeetings } from "@/components/dashboard/upcoming-meetings"
import { RecentMeetings } from "@/components/dashboard/recent-meetings"
import { QuickActions } from "@/components/dashboard/quick-actions"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/login")
  }

  return (
    <DashboardShell>
      <DashboardHeader heading="Dashboard" text="Welcome back, manage your meetings and schedule." />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <QuickActions className="md:col-span-2 lg:col-span-1" />
        <UpcomingMeetings className="md:col-span-2 lg:col-span-2" />
      </div>
      <RecentMeetings />
    </DashboardShell>
  )
}
