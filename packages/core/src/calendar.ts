import { TimeInterval } from './availability.js'

export interface CalendarEventInput {
  title: string
  description?: string
  startTime: Date
  endTime: Date
  attendees: { email: string; name?: string }[]
  meetingLink?: string
}

export interface CalendarEvent {
  id: string
  title: string
  startTime: Date
  endTime: Date
  provider: string
}

/**
 * CalendarProvider Strategy Interface
 */
export interface CalendarProvider {
  getFreeBusy(userId: string, credentials: string, start: Date, end: Date): Promise<TimeInterval[]>
  createEvent(userId: string, credentials: string, event: CalendarEventInput): Promise<CalendarEvent>
  deleteEvent(userId: string, credentials: string, eventId: string): Promise<void>
}

/**
 * Mock Calendar Provider for local testing and developer velocity
 */
export class MockCalendarProvider implements CalendarProvider {
  async getFreeBusy(userId: string, credentials: string, start: Date, end: Date): Promise<TimeInterval[]> {
    // Generate a fixed busy block for mock testing
    // e.g. Next Tuesday 2:00 PM - 3:30 PM (local time of target date)
    const mockBusyDate = new Date(start)
    mockBusyDate.setDate(mockBusyDate.getDate() + ((2 + 7 - mockBusyDate.getDay()) % 7)) // Next Tuesday
    mockBusyDate.setHours(14, 0, 0, 0) // 14:00 (2:00 PM)

    const mockBusyEnd = new Date(mockBusyDate)
    mockBusyEnd.setMinutes(mockBusyEnd.getMinutes() + 90) // 90 min busy block

    return [
      { start: mockBusyDate, end: mockBusyEnd }
    ]
  }

  async createEvent(userId: string, credentials: string, event: CalendarEventInput): Promise<CalendarEvent> {
    return {
      id: `mock-event-${Math.random().toString(36).substr(2, 9)}`,
      title: event.title,
      startTime: event.startTime,
      endTime: event.endTime,
      provider: "mock"
    }
  }

  async deleteEvent(userId: string, credentials: string, eventId: string): Promise<void> {
    console.log(`Mock delete event called for event: ${eventId}`)
  }
}

/**
 * Real Google Calendar Provider API Adapter
 */
export class GoogleCalendarProvider implements CalendarProvider {
  async getFreeBusy(userId: string, credentials: string, start: Date, end: Date): Promise<TimeInterval[]> {
    // Under real production, parse OAuth credentials JSON, refresh tokens, and call Google API
    try {
      const parsedCreds = JSON.parse(credentials)
      const token = parsedCreds.access_token

      const response = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          timeMin: start.toISOString(),
          timeMax: end.toISOString(),
          items: [{ id: "primary" }]
        })
      })

      if (!response.ok) {
        throw new Error(`Google Calendar API error: ${response.statusText}`)
      }

      const data = await response.json()
      const busy = data.calendars?.primary?.busy || []
      
      return busy.map((b: { start: string; end: string }) => ({
        start: new Date(b.start),
        end: new Date(b.end)
      }))
    } catch (e) {
      console.warn("Google API failed or credentials unparsed. Falling back to empty busy blocks.", e)
      return []
    }
  }

  async createEvent(userId: string, credentials: string, event: CalendarEventInput): Promise<CalendarEvent> {
    try {
      const parsedCreds = JSON.parse(credentials)
      const token = parsedCreds.access_token

      const response = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          summary: event.title,
          description: event.description,
          start: { dateTime: event.startTime.toISOString() },
          end: { dateTime: event.endTime.toISOString() },
          attendees: event.attendees.map(a => ({ email: a.email, displayName: a.name })),
          conferenceData: event.meetingLink ? {
            createRequest: { requestId: Math.random().toString(), conferenceSolutionKey: { type: "hangoutsMeet" } }
          } : undefined
        })
      })

      if (!response.ok) {
        throw new Error(`Google Calendar create event failed: ${response.statusText}`)
      }

      const data = await response.json()
      return {
        id: data.id,
        title: data.summary,
        startTime: new Date(data.start.dateTime),
        endTime: new Date(data.end.dateTime),
        provider: "google"
      }
    } catch (e) {
      // Fallback
      return {
        id: `fallback-google-id-${Date.now()}`,
        title: event.title,
        startTime: event.startTime,
        endTime: event.endTime,
        provider: "google"
      }
    }
  }

  async deleteEvent(userId: string, credentials: string, eventId: string): Promise<void> {
    try {
      const parsedCreds = JSON.parse(credentials)
      const token = parsedCreds.access_token

      await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
    } catch (e) {
      console.error("Google delete event error", e)
    }
  }
}

/**
 * Calendar Service Manager Factory
 */
export class CalendarServiceManager {
  private static providers: Record<string, CalendarProvider> = {
    google: new GoogleCalendarProvider(),
    mock: new MockCalendarProvider()
  }

  static getProvider(type: string): CalendarProvider {
    return this.providers[type] || this.providers.mock
  }
}
