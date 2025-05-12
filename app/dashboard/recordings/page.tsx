import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getServerSession } from "next-auth/next"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { RecordingsList } from "@/components/dashboard/recordings-list"

export default async function RecordingsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/login")
  }

  return (
    <DashboardShell>
      <DashboardHeader heading="Recordings" text="Access and manage your meeting recordings." />
      <div className="grid gap-8">
        <RecordingsList />
      </div>
    </DashboardShell>
  )
}
