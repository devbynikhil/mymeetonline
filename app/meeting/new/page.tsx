import { MeetingRoom } from "@/components/meeting/meeting-room"
import { getServerSession } from "next-auth/next"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export default async function NewMeetingPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/login?callbackUrl=/meeting/new")
  }

  // Generate a random meeting ID
  const meetingId = Math.random().toString(36).substring(2, 12)

  return <MeetingRoom meetingId={meetingId} user={session.user} />
}
