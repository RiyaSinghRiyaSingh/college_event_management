export interface EmailTemplate {
  subject: string
  html: string
  text: string
}

export interface EmailData {
  to: string
  from: string
  subject: string
  html: string
  text: string
}

// Mock email service for demonstration
export class EmailService {
  private static instance: EmailService
  private sentEmails: EmailData[] = []

  private constructor() {}

  static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService()
    }
    return EmailService.instance
  }

  async sendEmail(emailData: EmailData): Promise<boolean> {
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Store email for demonstration purposes
      this.sentEmails.push({
        ...emailData,
        from: "events@college.edu",
      })

      console.log("[v0] Email sent successfully:", emailData.subject)
      return true
    } catch (error) {
      console.error("[v0] Failed to send email:", error)
      return false
    }
  }

  getSentEmails(): EmailData[] {
    return this.sentEmails
  }

  clearSentEmails(): void {
    this.sentEmails = []
  }
}

// Email templates
export const emailTemplates = {
  registrationConfirmation: (
    eventTitle: string,
    eventDate: string,
    eventTime: string,
    eventLocation: string,
    userName: string,
  ): EmailTemplate => ({
    subject: `Registration Confirmed: ${eventTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Registration Confirmation</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .event-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
            .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Registration Confirmed!</h1>
            </div>
            <div class="content">
              <p>Dear ${userName},</p>
              <p>Thank you for registering for our event. Your registration has been confirmed!</p>
              
              <div class="event-details">
                <h3>${eventTitle}</h3>
                <p><strong>Date:</strong> ${eventDate}</p>
                <p><strong>Time:</strong> ${eventTime}</p>
                <p><strong>Location:</strong> ${eventLocation}</p>
              </div>
              
              <p>Please save this email as your confirmation. We look forward to seeing you at the event!</p>
              
              <p>If you need to make any changes to your registration, please contact us at events@college.edu</p>
            </div>
            <div class="footer">
              <p>College Event Management System<br>
              This is an automated message, please do not reply.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Registration Confirmed: ${eventTitle}

Dear ${userName},

Thank you for registering for our event. Your registration has been confirmed!

Event Details:
- Event: ${eventTitle}
- Date: ${eventDate}
- Time: ${eventTime}
- Location: ${eventLocation}

Please save this email as your confirmation. We look forward to seeing you at the event!

If you need to make any changes to your registration, please contact us at events@college.edu

College Event Management System
This is an automated message, please do not reply.
    `,
  }),

  registrationCancellation: (eventTitle: string, userName: string): EmailTemplate => ({
    subject: `Registration Cancelled: ${eventTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Registration Cancelled</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Registration Cancelled</h1>
            </div>
            <div class="content">
              <p>Dear ${userName},</p>
              <p>Your registration for <strong>${eventTitle}</strong> has been successfully cancelled.</p>
              <p>If this was done in error, you can register again through our event portal.</p>
              <p>Thank you for your interest in our events!</p>
            </div>
            <div class="footer">
              <p>College Event Management System<br>
              This is an automated message, please do not reply.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Registration Cancelled: ${eventTitle}

Dear ${userName},

Your registration for ${eventTitle} has been successfully cancelled.

If this was done in error, you can register again through our event portal.

Thank you for your interest in our events!

College Event Management System
This is an automated message, please do not reply.
    `,
  }),

  eventReminder: (
    eventTitle: string,
    eventDate: string,
    eventTime: string,
    eventLocation: string,
    userName: string,
  ): EmailTemplate => ({
    subject: `Reminder: ${eventTitle} is Tomorrow!`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Event Reminder</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #059669; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .event-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Event Reminder</h1>
            </div>
            <div class="content">
              <p>Dear ${userName},</p>
              <p>This is a friendly reminder that you're registered for the following event:</p>
              
              <div class="event-details">
                <h3>${eventTitle}</h3>
                <p><strong>Date:</strong> ${eventDate}</p>
                <p><strong>Time:</strong> ${eventTime}</p>
                <p><strong>Location:</strong> ${eventLocation}</p>
              </div>
              
              <p>We're excited to see you there! Please arrive 15 minutes early for check-in.</p>
              <p>If you can no longer attend, please cancel your registration to free up space for others.</p>
            </div>
            <div class="footer">
              <p>College Event Management System<br>
              This is an automated message, please do not reply.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Event Reminder: ${eventTitle} is Tomorrow!

Dear ${userName},

This is a friendly reminder that you're registered for the following event:

Event Details:
- Event: ${eventTitle}
- Date: ${eventDate}
- Time: ${eventTime}
- Location: ${eventLocation}

We're excited to see you there! Please arrive 15 minutes early for check-in.

If you can no longer attend, please cancel your registration to free up space for others.

College Event Management System
This is an automated message, please do not reply.
    `,
  }),
}
