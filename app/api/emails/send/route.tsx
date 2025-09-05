import { type NextRequest, NextResponse } from "next/server"

// Mock email storage - in production, use a real email service like SendGrid, Resend, etc.
const sentEmails: any[] = []

const emailTemplates = {
  registration_confirmation: {
    subject: "Event Registration Confirmed",
    getHtml: (data: any) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Registration Confirmed!</h2>
        <p>Dear ${data.userName},</p>
        <p>Your registration for <strong>${data.eventTitle}</strong> has been confirmed.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Event Details:</h3>
          <p><strong>Event:</strong> ${data.eventTitle}</p>
          <p><strong>Date:</strong> ${data.eventDate}</p>
          <p><strong>Time:</strong> ${data.eventTime}</p>
          <p><strong>Location:</strong> ${data.eventLocation}</p>
          <p><strong>Confirmation Code:</strong> ${data.confirmationCode}</p>
        </div>
        <p>Please save this confirmation code for your records.</p>
        <p>Best regards,<br>College Event Management Team</p>
      </div>
    `,
    getText: (data: any) => `
      Registration Confirmed!
      
      Dear ${data.userName},
      
      Your registration for ${data.eventTitle} has been confirmed.
      
      Event Details:
      - Event: ${data.eventTitle}
      - Date: ${data.eventDate}
      - Time: ${data.eventTime}
      - Location: ${data.eventLocation}
      - Confirmation Code: ${data.confirmationCode}
      
      Please save this confirmation code for your records.
      
      Best regards,
      College Event Management Team
    `,
  },
  registration_cancelled: {
    subject: "Event Registration Cancelled",
    getHtml: (data: any) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Registration Cancelled</h2>
        <p>Dear ${data.userName},</p>
        <p>Your registration for <strong>${data.eventTitle}</strong> has been cancelled as requested.</p>
        <p>If this was a mistake, you can register again if spots are still available.</p>
        <p>Best regards,<br>College Event Management Team</p>
      </div>
    `,
    getText: (data: any) => `
      Registration Cancelled
      
      Dear ${data.userName},
      
      Your registration for ${data.eventTitle} has been cancelled as requested.
      
      If this was a mistake, you can register again if spots are still available.
      
      Best regards,
      College Event Management Team
    `,
  },
}

export async function POST(request: NextRequest) {
  try {
    const { type, to, eventId, confirmationCode, userName } = await request.json()

    // Mock event data - in production, fetch from database
    const mockEvents: any = {
      1: { title: "Tech Symposium 2024", date: "2024-03-15", time: "09:00", location: "Main Auditorium" },
      2: { title: "Cultural Night", date: "2024-03-22", time: "18:00", location: "Student Center" },
      3: { title: "Sports Tournament", date: "2024-04-05", time: "08:00", location: "Sports Complex" },
    }

    const event = mockEvents[eventId]
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    const template = emailTemplates[type as keyof typeof emailTemplates]
    if (!template) {
      return NextResponse.json({ error: "Invalid email template" }, { status: 400 })
    }

    const emailData = {
      userName: userName || "Student",
      eventTitle: event.title,
      eventDate: event.date,
      eventTime: event.time,
      eventLocation: event.location,
      confirmationCode,
    }

    const email = {
      id: sentEmails.length + 1,
      to,
      subject: template.subject,
      html: template.getHtml(emailData),
      text: template.getText(emailData),
      type,
      eventId,
      sentAt: new Date().toISOString(),
      status: "sent",
    }

    sentEmails.push(email)

    // In production, actually send the email using a service like SendGrid, Resend, etc.
    console.log(`[v0] Mock email sent to ${to}: ${template.subject}`)

    return NextResponse.json({
      message: "Email sent successfully",
      emailId: email.id,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json(sentEmails)
}
