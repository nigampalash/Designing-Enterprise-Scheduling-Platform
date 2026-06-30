import { describe, it, expect } from 'vitest'
import {
  checkOverlap,
  parseTimeToMinutes,
  generatePotentialSlots,
  filterBusySlots,
  calculateUserAvailability,
  calculateCollectiveAvailability,
  allocateRoundRobinHost,
  TimeInterval,
  DaySchedule
} from './availability'

describe('Core Scheduling Algorithms', () => {
  
  describe('checkOverlap', () => {
    it('should detect overlapping time intervals', () => {
      const a = { start: new Date('2026-07-01T09:00:00Z'), end: new Date('2026-07-01T10:00:00Z') }
      const b = { start: new Date('2026-07-01T09:30:00Z'), end: new Date('2026-07-01T10:30:00Z') }
      expect(checkOverlap(a, b)).toBe(true)
    })

    it('should return false if intervals do not overlap', () => {
      const a = { start: new Date('2026-07-01T09:00:00Z'), end: new Date('2026-07-01T10:00:00Z') }
      const b = { start: new Date('2026-07-01T10:00:00Z'), end: new Date('2026-07-01T11:00:00Z') }
      expect(checkOverlap(a, b)).toBe(false)
    })
  })

  describe('parseTimeToMinutes', () => {
    it('should parse HH:MM format to minutes since midnight', () => {
      expect(parseTimeToMinutes('09:30')).toBe(570)
      expect(parseTimeToMinutes('17:00')).toBe(1020)
    })
  })

  describe('generatePotentialSlots', () => {
    it('should generate slots based on working hours', () => {
      const date = new Date('2026-07-01T00:00:00Z') // A Wednesday
      date.setUTCHours(0, 0, 0, 0)
      const schedules: DaySchedule[] = [
        { dayOfWeek: date.getDay(), startTime: '09:00', endTime: '10:00' }
      ]
      
      const slots = generatePotentialSlots(date, schedules, 30, 30)
      expect(slots).toHaveLength(2) // 09:00-09:30 and 09:30-10:00
      expect(slots[0].start.getHours()).toBe(9)
      expect(slots[0].end.getMinutes()).toBe(30)
    })
  })

  describe('filterBusySlots', () => {
    it('should remove slots that overlap with busy times, accounting for buffer times', () => {
      const slots = [
        { start: new Date('2026-07-01T09:00:00Z'), end: new Date('2026-07-01T09:30:00Z') },
        { start: new Date('2026-07-01T09:30:00Z'), end: new Date('2026-07-01T10:00:00Z') }
      ]
      const busy = [
        { start: new Date('2026-07-01T09:15:00Z'), end: new Date('2026-07-01T09:45:00Z') }
      ]
      const constraint = { duration: 30, bufferBefore: 0, bufferAfter: 0 }
      
      const freeSlots = filterBusySlots(slots, busy, constraint)
      expect(freeSlots).toHaveLength(0) // both overlap with busy slot
    })
  })

  describe('calculateCollectiveAvailability', () => {
    it('should return intersection of slots between hosts', () => {
      const hostASlots = [
        { start: new Date('2026-07-01T09:00:00Z'), end: new Date('2026-07-01T09:30:00Z') },
        { start: new Date('2026-07-01T10:00:00Z'), end: new Date('2026-07-01T10:30:00Z') }
      ]
      const hostBSlots = [
        { start: new Date('2026-07-01T10:00:00Z'), end: new Date('2026-07-01T10:30:00Z') },
        { start: new Date('2026-07-01T11:00:00Z'), end: new Date('2026-07-01T11:30:00Z') }
      ]

      const overlap = calculateCollectiveAvailability([hostASlots, hostBSlots])
      expect(overlap).toHaveLength(1)
      expect(overlap[0].start.getTime()).toBe(new Date('2026-07-01T10:00:00Z').getTime())
    })
  })

  describe('allocateRoundRobinHost', () => {
    it('should select host with best scoring ratio of weight/load', () => {
      const hosts = [
        { userId: 'user-a', weight: 100 },
        { userId: 'user-b', weight: 50 }
      ]
      
      // Case 1: Load is equal, user-a has double the weight
      const selected1 = allocateRoundRobinHost(hosts, { 'user-a': 0, 'user-b': 0 })
      expect(selected1.userId).toBe('user-a')

      // Case 2: user-a already has high load, user-b is free
      const selected2 = allocateRoundRobinHost(hosts, { 'user-a': 3, 'user-b': 0 })
      expect(selected2.userId).toBe('user-b') // user-b score: 50/(0+1)=50. user-a score: 100/(3+1)=25.
    })
  })
})
