export interface NotificationPayload {
  to: string
  subject?: string
  body: string
  metadata?: Record<string, any>
}

/**
 * NotificationProvider strategy interface
 */
export interface NotificationProvider {
  send(payload: NotificationPayload): Promise<boolean>
}

/**
 * Email Notification Provider (SendGrid REST implementation)
 */
export class SendGridEmailProvider implements NotificationProvider {
  async send(payload: NotificationPayload): Promise<boolean> {
    const apiKey = process.env.SENDGRID_API_KEY
    if (!apiKey) {
      console.warn("SENDGRID_API_KEY is not defined. Logging mail body to output:")
      console.log(`[MAIL] TO: ${payload.to} | SUBJECT: ${payload.subject} | BODY: ${payload.body}`)
      return true
    }

    try {
      const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: payload.to }] }],
          from: { email: process.env.EMAIL_FROM || "noreply@chronoflow.com" },
          subject: payload.subject || "ChronoFlow Notification",
          content: [{ type: "text/plain", value: payload.body }]
        })
      })

      return response.ok
    } catch (e) {
      console.error("SendGrid API email deliver failed", e)
      return false
    }
  }
}

/**
 * Twilio SMS / WhatsApp Provider
 */
export class TwilioSmsProvider implements NotificationProvider {
  async send(payload: NotificationPayload): Promise<boolean> {
    const accountSid = process.env.TWILIO_ACCOUNT_SID
    const authToken = process.env.TWILIO_AUTH_TOKEN
    const fromNumber = process.env.TWILIO_FROM_NUMBER // e.g. "+1234567890"

    if (!accountSid || !authToken || !fromNumber) {
      console.warn("Twilio SMS credentials not defined. Logging SMS to output:")
      console.log(`[SMS] TO: ${payload.to} | BODY: ${payload.body}`)
      return true
    }

    try {
      // Check if it is a WhatsApp destination
      const isWhatsApp = payload.to.startsWith("whatsapp:")
      const formattedFrom = isWhatsApp ? `whatsapp:${fromNumber}` : fromNumber

      const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          To: payload.to,
          From: formattedFrom,
          Body: payload.body
        }).toString()
      })

      return response.ok
    } catch (e) {
      console.error("Twilio SMS delivery failed", e)
      return false
    }
  }
}

/**
 * Webhook Notification Provider (delivers payloads to Slack or Discord webhook channels)
 */
export class ChatWebhookProvider implements NotificationProvider {
  async send(payload: NotificationPayload): Promise<boolean> {
    const webhookUrl = payload.to // target webhook url passed inside the "to" field
    if (!webhookUrl.startsWith("http")) {
      console.error(`Invalid webhook target url: ${webhookUrl}`)
      return false
    }

    try {
      let requestBody = {}
      
      // Customize format for Discord vs Slack
      if (webhookUrl.includes("discord.com")) {
        requestBody = {
          content: `**[ChronoFlow Notification]** ${payload.subject ? `\n*${payload.subject}*` : ''}\n${payload.body}`
        }
      } else {
        // Default to Slack block styling
        requestBody = {
          text: payload.body,
          blocks: [
            {
              type: "section",
              text: {
                type: "mrkdwn",
                text: `*${payload.subject || "ChronoFlow Action"}*\n${payload.body}`
              }
            }
          ]
        }
      }

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      })

      return response.ok
    } catch (e) {
      console.error("Webhook dispatcher failed", e)
      return false
    }
  }
}

/**
 * Unified Communication Service orchestrating multicasting dispatches
 */
export class CommunicationService {
  private emailProvider = new SendGridEmailProvider()
  private smsProvider = new TwilioSmsProvider()
  private webhookProvider = new ChatWebhookProvider()

  async notifyBookingConfirmed(details: {
    attendeeEmail: string
    attendeeName: string
    hostEmail: string
    hostName: string
    meetingTitle: string
    timeString: string
    webhookUrl?: string
    smsNumber?: string
  }) {
    // 1. Dispatch Email to Attendee & Host
    await Promise.all([
      this.emailProvider.send({
        to: details.attendeeEmail,
        subject: `Confirmed: ${details.meetingTitle}`,
        body: `Hi ${details.attendeeName},\nYour meeting "${details.meetingTitle}" is confirmed for ${details.timeString}.\n\nBest,\nChronoFlow Scheduler`
      }),
      this.emailProvider.send({
        to: details.hostEmail,
        subject: `New Booking: ${details.meetingTitle} with ${details.attendeeName}`,
        body: `Hi ${details.hostName},\nYou have a new booking:\nEvent: ${details.meetingTitle}\nWith: ${details.attendeeName}\nTime: ${details.timeString}`
      })
    ])

    // 2. Dispatch SMS reminder if phone was provided
    if (details.smsNumber) {
      await this.smsProvider.send({
        to: details.smsNumber,
        body: `Hi ${details.attendeeName}, your meeting "${details.meetingTitle}" is scheduled for ${details.timeString}.`
      })
    }

    // 3. Dispatch to Slack/Discord Webhook if connected
    if (details.webhookUrl) {
      await this.webhookProvider.send({
        to: details.webhookUrl,
        subject: "Meeting Confirmed 📅",
        body: `*${details.meetingTitle}* has been booked!\nHost: ${details.hostName}\nGuest: ${details.attendeeName}\nTime: ${details.timeString}`
      })
    }
  }
}
export const communication = new CommunicationService()
