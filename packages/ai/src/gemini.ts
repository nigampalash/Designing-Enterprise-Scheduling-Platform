import { GoogleGenAI } from '@google/genai'

export interface ParsedSchedulingAction {
  action: 'CREATE_BOOKING' | 'RESCHEDULE' | 'CHECK_AVAILABILITY' | 'SUMMARIZE_MEETING' | 'UNKNOWN'
  meetingTitle?: string
  duration?: number
  attendeeName?: string
  attendeeEmail?: string
  relativeTimeDesc?: string
  notes?: string
}

export interface MeetingSummaryResult {
  summary: string
  actionItems: string[]
  followUpEmailDraft: string
}

/**
 * AI Scheduling Orchestrator powered by Google Gemini GenAI SDK
 */
export class ChronoFlowAIService {
  private ai: GoogleGenAI | null = null

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey })
    }
  }

  /**
   * Parses natural language prompts into structured scheduling instructions.
   * Utilizes Gemini schema forcing (Structured Outputs) for absolute safety.
   */
  async parseCommand(prompt: string): Promise<ParsedSchedulingAction> {
    if (!this.ai) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to mock NLP parser.")
      return this.mockParse(prompt)
    }

    try {
      // Prompt forcing Gemini to output structured scheduling properties
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Parse the following scheduling request and map it to a structured action:\n\n"${prompt}"`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              action: {
                type: 'STRING',
                enum: ['CREATE_BOOKING', 'RESCHEDULE', 'CHECK_AVAILABILITY', 'SUMMARIZE_MEETING', 'UNKNOWN']
              },
              meetingTitle: { type: 'STRING' },
              duration: { type: 'INTEGER' },
              attendeeName: { type: 'STRING' },
              attendeeEmail: { type: 'STRING' },
              relativeTimeDesc: { type: 'STRING' },
              notes: { type: 'STRING' }
            },
            required: ['action']
          }
        }
      })

      const text = response.text
      if (!text) throw new Error("Empty response from Gemini")
      return JSON.parse(text) as ParsedSchedulingAction
    } catch (e) {
      console.error("Gemini parse failed. Falling back to mock.", e)
      return this.mockParse(prompt)
    }
  }

  /**
   * Generates summary, action items and email drafts from meeting transcripts.
   */
  async summarizeMeeting(transcript: string): Promise<MeetingSummaryResult> {
    if (!this.ai) {
      return {
        summary: "Mock Summary: Discussed monorepo package layouts and database connections. Stripe integration scheduled for next phase.",
        actionItems: ["Configure stripe webhook handlers (Alex)", "Link calendar credentials schema (Alex)"],
        followUpEmailDraft: "Subject: Follow up on ChronoFlow Sync\n\nHi team,\nThanks for aligning today. Here are the action items..."
      }
    }

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Summarize the meeting transcript, list action items, and draft a follow-up email:\n\n"${transcript}"`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              summary: { type: 'STRING' },
              actionItems: {
                type: 'ARRAY',
                items: { type: 'STRING' }
              },
              followUpEmailDraft: { type: 'STRING' }
            },
            required: ['summary', 'actionItems', 'followUpEmailDraft']
          }
        }
      })

      const text = response.text
      if (!text) throw new Error("Empty transcript summary from Gemini")
      return JSON.parse(text) as MeetingSummaryResult
    } catch (e) {
      console.error("Gemini summary failed. Falling back.", e)
      return {
        summary: "Fallback Summary: Discussion completed.",
        actionItems: [],
        followUpEmailDraft: "Follow up email..."
      }
    }
  }

  /**
   * Local rule-based parser fallback if no API key is specified
   */
  private mockParse(prompt: string): ParsedSchedulingAction {
    const lower = prompt.toLowerCase()
    
    if (lower.includes('schedule') || lower.includes('book') || lower.includes('meet')) {
      // Find duration mock
      let duration = 30
      if (lower.includes('15')) duration = 15
      else if (lower.includes('45')) duration = 45
      else if (lower.includes('60') || lower.includes('hour')) duration = 60

      return {
        action: 'CREATE_BOOKING',
        meetingTitle: 'AI-Generated Synchronization',
        duration,
        attendeeName: 'Sarah Jenkins',
        attendeeEmail: 'sarah@example.com',
        relativeTimeDesc: 'next Tuesday afternoon',
        notes: `Extracted from prompt: "${prompt}"`
      }
    }

    if (lower.includes('move') || lower.includes('reschedule') || lower.includes('postpone')) {
      return {
        action: 'RESCHEDULE',
        meetingTitle: 'Rescheduled Sync',
        relativeTimeDesc: 'Wednesday afternoon',
        notes: `Rescheduling instruction: "${prompt}"`
      }
    }

    if (lower.includes('free') || lower.includes('avail') || lower.includes('slots')) {
      return {
        action: 'CHECK_AVAILABILITY',
        relativeTimeDesc: 'next week'
      }
    }

    if (lower.includes('summary') || lower.includes('transcript') || lower.includes('action')) {
      return {
        action: 'SUMMARIZE_MEETING'
      }
    }

    return {
      action: 'UNKNOWN'
    }
  }
}
