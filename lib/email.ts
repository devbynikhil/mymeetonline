import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendMeetingInvitation(
  to: string,
  meetingId: string,
  hostName: string,
  meetingTitle: string,
  meetingDate: Date,
  meetingDescription?: string,
) {
  const meetingUrl = `${process.env.NEXT_PUBLIC_APP_URL}/meeting/${meetingId}`

  try {
    const { data, error } = await resend.emails.send({
      from: "MeetSync <meetings@yourdomain.com>",
      to: [to],
      subject: `Meeting Invitation: ${meetingTitle}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #0070f3; margin-bottom: 8px;">Meeting Invitation</h1>
          <p style="margin-top: 0; color: #666;">You've been invited to join a meeting</p>
          
          <div style="border: 1px solid #eaeaea; border-radius: 5px; padding: 20px; margin: 24px 0;">
            <h2 style="margin-top: 0;">${meetingTitle}</h2>
            <p><strong>Host:</strong> ${hostName}</p>
            <p><strong>Date:</strong> ${meetingDate.toLocaleString()}</p>
            ${meetingDescription ? `<p><strong>Description:</strong> ${meetingDescription}</p>` : ""}
            
            <div style="margin-top: 24px;">
              <a href="${meetingUrl}" style="background-color: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Join Meeting</a>
            </div>
          </div>
          
          <p style="color: #666; font-size: 14px;">If the button above doesn't work, copy and paste this link into your browser:</p>
          <p style="color: #0070f3; font-size: 14px;">${meetingUrl}</p>
          
          <hr style="border: none; border-top: 1px solid #eaeaea; margin: 24px 0;" />
          <p style="color: #666; font-size: 12px;">This is an automated email from MeetSync. Please do not reply to this email.</p>
        </div>
      `,
    })

    if (error) {
      console.error("Error sending email:", error)
      throw new Error(error.message)
    }

    return data
  } catch (error) {
    console.error("Error sending email:", error)
    throw error
  }
}

export async function sendMeetingReminder(to: string, meetingId: string, meetingTitle: string, meetingDate: Date) {
  const meetingUrl = `${process.env.NEXT_PUBLIC_APP_URL}/meeting/${meetingId}`

  try {
    const { data, error } = await resend.emails.send({
      from: "MeetSync <meetings@yourdomain.com>",
      to: [to],
      subject: `Reminder: ${meetingTitle} starts soon`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #0070f3; margin-bottom: 8px;">Meeting Reminder</h1>
          <p style="margin-top: 0; color: #666;">Your meeting starts soon</p>
          
          <div style="border: 1px solid #eaeaea; border-radius: 5px; padding: 20px; margin: 24px 0;">
            <h2 style="margin-top: 0;">${meetingTitle}</h2>
            <p><strong>Date:</strong> ${meetingDate.toLocaleString()}</p>
            
            <div style="margin-top: 24px;">
              <a href="${meetingUrl}" style="background-color: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Join Meeting</a>
            </div>
          </div>
          
          <p style="color: #666; font-size: 14px;">If the button above doesn't work, copy and paste this link into your browser:</p>
          <p style="color: #0070f3; font-size: 14px;">${meetingUrl}</p>
          
          <hr style="border: none; border-top: 1px solid #eaeaea; margin: 24px 0;" />
          <p style="color: #666; font-size: 12px;">This is an automated email from MeetSync. Please do not reply to this email.</p>
        </div>
      `,
    })

    if (error) {
      console.error("Error sending email:", error)
      throw new Error(error.message)
    }

    return data
  } catch (error) {
    console.error("Error sending email:", error)
    throw error
  }
}
