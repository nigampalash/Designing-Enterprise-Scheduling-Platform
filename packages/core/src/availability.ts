export interface TimeInterval {
  start: Date
  end: Date
}

export interface DaySchedule {
  dayOfWeek: number // 0 = Sunday, 1 = Monday, etc.
  startTime: string // "HH:MM"
  endTime: string   // "HH:MM"
}

export interface BookingConstraint {
  duration: number       // in minutes
  bufferBefore: number   // in minutes
  bufferAfter: number    // in minutes
  bookingLimit?: number  // max bookings per day
}

/**
 * Checks if two time intervals overlap.
 */
export function checkOverlap(a: TimeInterval, b: TimeInterval): boolean {
  return a.start < b.end && b.start < a.end
}

/**
 * Parses "HH:MM" string and returns minutes since midnight.
 */
export function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number)
  if (isNaN(hours) || isNaN(minutes)) return 0
  return hours * 60 + minutes
}

/**
 * Generates initial time slots for a specific date based on host's day schedule, event duration, and slot step increment.
 */
export function generatePotentialSlots(
  date: Date,
  daySchedules: DaySchedule[],
  duration: number,
  stepMinutes: number = 15
): TimeInterval[] {
  const slots: TimeInterval[] = []
  const dayOfWeek = date.getDay()
  const matchingSchedules = daySchedules.filter(s => s.dayOfWeek === dayOfWeek)

  for (const schedule of matchingSchedules) {
    const startMinutes = parseTimeToMinutes(schedule.startTime)
    const endMinutes = parseTimeToMinutes(schedule.endTime)
    
    // Start generating slots
    let currentMinutes = startMinutes
    while (currentMinutes + duration <= endMinutes) {
      const slotStart = new Date(date)
      slotStart.setHours(Math.floor(currentMinutes / 60), currentMinutes % 60, 0, 0)

      const slotEnd = new Date(slotStart)
      slotEnd.setMinutes(slotStart.getMinutes() + duration)

      slots.push({ start: slotStart, end: slotEnd })
      currentMinutes += stepMinutes
    }
  }

  return slots
}

/**
 * Filters out slots that overlap with any busy intervals.
 * Busy intervals include: confirmed bookings, external calendar events, and buffer times.
 */
export function filterBusySlots(
  slots: TimeInterval[],
  busyIntervals: TimeInterval[],
  constraint: BookingConstraint
): TimeInterval[] {
  return slots.filter(slot => {
    // Apply buffer constraints to create a "shadow block" for checking conflict
    const shadowStart = new Date(slot.start)
    shadowStart.setMinutes(shadowStart.getMinutes() - constraint.bufferBefore)
    
    const shadowEnd = new Date(slot.end)
    shadowEnd.setMinutes(shadowEnd.getMinutes() + constraint.bufferAfter)
    
    const shadowInterval: TimeInterval = { start: shadowStart, end: shadowEnd }

    // Check if shadowInterval overlaps with any busy block
    return !busyIntervals.some(busy => checkOverlap(shadowInterval, busy))
  })
}

/**
 * Calculates available time slots for a single user.
 */
export function calculateUserAvailability(
  targetDate: Date,
  workingHours: DaySchedule[],
  existingBookings: TimeInterval[],
  externalCalendarBusy: TimeInterval[],
  constraint: BookingConstraint
): TimeInterval[] {
  // 1. Generate base potential slots
  const potentialSlots = generatePotentialSlots(targetDate, workingHours, constraint.duration)

  // 2. Combine all busy blocks (internal + external)
  const allBusy = [...existingBookings, ...externalCalendarBusy]

  // 3. Filter slots against busy blocks with buffers
  return filterBusySlots(potentialSlots, allBusy, constraint)
}

/**
 * Collective Scheduling availability:
 * Takes multiple hosts' availability slots and calculates the overlap (intersection) where ALL hosts are free.
 */
export function calculateCollectiveAvailability(
  hostsSlots: TimeInterval[][]
): TimeInterval[] {
  if (hostsSlots.length === 0) return []
  if (hostsSlots.length === 1) return hostsSlots[0]

  // Start with first host's slots
  let result = hostsSlots[0]

  for (let i = 1; i < hostsSlots.length; i++) {
    const nextHostSlots = hostsSlots[i]
    result = result.filter(slotA =>
      nextHostSlots.some(slotB =>
        slotA.start.getTime() === slotB.start.getTime() &&
        slotA.end.getTime() === slotB.end.getTime()
      )
    )
  }

  return result
}

/**
 * Round Robin allocation algorithm.
 * Selects a host based on weights (probability distribution) or distribution rules.
 */
export function allocateRoundRobinHost<T extends { userId: string; weight: number }>(
  hosts: T[],
  historicalBookingCounts: Record<string, number>
): T {
  if (hosts.length === 0) {
    throw new Error("No hosts available for Round Robin allocation")
  }
  if (hosts.length === 1) return hosts[0]

  // Calculate scores: Higher weight & lower booking counts get prioritized
  let bestHost = hosts[0]
  let bestScore = -Infinity

  for (const host of hosts) {
    const bookingsCount = historicalBookingCounts[host.userId] || 0
    // Score formula: weight / (bookingsCount + 1)
    const score = host.weight / (bookingsCount + 1)
    if (score > bestScore) {
      bestScore = score
      bestHost = host
    }
  }

  return bestHost
}
