import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { connectToDatabase } from "@/lib/mongodb"
import { sendMeetingInvitation } from "@/lib/email"
import { z } from "zod"

const meetingSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  date: z.string().transform((str) => new Date(str)),
  startTime: z.string(),
  duration: z.string().transform((str) => Number.parseInt(str, 10)),
  participants: z.string().optional(),
})

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const validatedData = meetingSchema.parse(body)

    // Generate a unique meeting ID
    const meetingId = Math.random().toString(36).substring(2, 12)

    // Parse participants emails
    const participantEmails = validatedData.participants
      ? validatedData.participants.split(",").map((email) => email.trim())
      : []

    // Create meeting object
    const meeting = {
      meetingId,
      title: validatedData.title,
      description: validatedData.description || "",
      date: validatedData.date,
      startTime: validatedData.startTime,
      duration: validatedData.duration,
      hostId: session.user.id,
      hostName: session.user.name,
      participants: participantEmails,
      createdAt: new Date(),
    }

    // Save meeting to database
    const { db } = await connectToDatabase()
    const result = await db.collection("meetings").insertOne(meeting)

    // Send email invitations to participants
    if (participantEmails.length > 0) {
      for (const email of participantEmails) {
        try {
          await sendMeetingInvitation(
            email,
            meetingId,
            session.user.name || "Unknown Host",
            validatedData.title,
            validatedData.date,
            validatedData.description,
          )
        } catch (error) {
          console.error(`Error sending invitation to ${email}:`, error)
        }
      }
    }

    return NextResponse.json(
      {
        message: "Meeting scheduled successfully",
        meetingId,
        meeting,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error scheduling meeting:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid input data", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const userId = session.user.id
    const upcoming = searchParams.get("upcoming") === "true"

    const { db } = await connectToDatabase()

    let query: any = {}

    if (upcoming) {
      // Get upcoming meetings (where date is in the future)
      query = {
        $or: [{ hostId: userId }, { participants: session.user.email }],
        date: { $gte: new Date() },
      }
    } else {
      // Get all meetings
      query = {
        $or: [{ hostId: userId }, { participants: session.user.email }],
      }
    }

    const meetings = await db.collection("meetings").find(query).sort({ date: 1 }).toArray()

    return NextResponse.json({ meetings })
  } catch (error) {
    console.error("Error fetching meetings:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
