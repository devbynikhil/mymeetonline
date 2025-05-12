import { ScheduleMeetingForm } from "@/components/dashboard/schedule-meeting-form"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getServerSession } from "next-auth/next"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export default async function ScheduleMeetingPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/login")
  }

  return (
    <DashboardShell>
      <DashboardHeader heading="Schedule a Meeting" text="Create a new meeting and invite participants." />
      <div className="grid gap-8">
        <ScheduleMeetingForm />
      </div>
    </DashboardShell>
  )
}
