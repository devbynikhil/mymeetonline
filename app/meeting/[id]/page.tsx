import { MeetingRoom } from "@/components/meeting/meeting-room"
import { getServerSession } from "next-auth/next"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

interface MeetingPageProps {
  params: {
    id: string
  }
}

export default async function MeetingPage({ params }: MeetingPageProps) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect(`/auth/login?callbackUrl=/meeting/${params.id}`)
  }

  return <MeetingRoom meetingId={params.id} user={session.user} />
}
