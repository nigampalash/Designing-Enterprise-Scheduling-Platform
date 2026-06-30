'use client'

import React, { useState, use } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarDays,
  Clock,
  User,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Globe,
  DollarSign
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

interface BookingPageProps {
  params: Promise<{
    username: string
    slug: string
  }>
}

export default function BookingPage({ params }: BookingPageProps) {
  // React 19 unwrapping of params promise
  const { username, slug } = use(params)
  
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1) // 1: Date/Time, 2: Details, 3: Payment (if applicable), 4: Confirmed
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [attendeeName, setAttendeeName] = useState('')
  const [attendeeEmail, setAttendeeEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  
  // Resolve event metadata based on slug
  const isPaid = slug === 'consulting'
  const price = isPaid ? '$75.00' : null
  const duration = slug === '15m-chat' ? 15 : slug === 'consulting' ? 30 : 45
  const title = slug === '15m-chat' ? '15m Quick Chat' : slug === 'consulting' ? '30m Consulting Session' : 'Design Review'

  // Generate calendar days (mocking active month)
  const daysInMonth = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i + 1)
    return d
  })

  // Mock available slots for selected date
  const slots = ['09:00 AM', '10:15 AM', '11:00 AM', '01:30 PM', '02:45 PM', '04:00 PM']

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr)
    setSelectedSlot(null)
  }

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isPaid) {
      setStep(3)
    } else {
      setStep(4)
    }
  }

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setStep(4)
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col items-center justify-center p-4 md:p-6 font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
      
      {/* Back to Host Button */}
      <div className="w-full max-w-4xl mb-4 flex items-center justify-between">
        <a href="/" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-white transition-all bg-secondary/30 border border-border/40 px-3 py-1.5 rounded-lg">
          <ArrowLeft className="h-3 w-3" /> Back to Dashboard
        </a>
        <div className="flex items-center gap-1 bg-secondary/30 border border-border/40 px-2 py-1 rounded-lg">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="text-[10px] text-muted-foreground font-mono">Secure TLS</span>
        </div>
      </div>

      {/* Booking Grid Wrapper */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-5 gap-6 border border-border/30 bg-[#09090b]/80 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl z-10">
        
        {/* Left Column: Event Type Summary */}
        <div className="md:col-span-2 border-r border-border/30 p-6 space-y-6 bg-secondary/5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20">
              Host: @{username}
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">{title}</h1>
            <p className="text-xs text-muted-foreground">Booked via ChronoFlow availability engine. Standard conflict resolution active.</p>
          </div>

          <div className="space-y-3 pt-4 border-t border-border/20">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <Clock className="h-4 w-4 text-primary" />
              <span>{duration} minutes duration</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <Globe className="h-4 w-4 text-primary" />
              <span>Timezone: America/New_York (EST)</span>
            </div>
            {price && (
              <div className="flex items-center gap-3 text-xs text-emerald-400 font-semibold bg-emerald-500/5 border border-emerald-500/10 p-2 rounded-lg">
                <DollarSign className="h-4 w-4 text-emerald-400" />
                <span>Paid consultation: {price}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Multi-step interactive flow */}
        <div className="md:col-span-3 p-6 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: Date & Time selector */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-white">Select Date & Time</h2>
                  <p className="text-xs text-muted-foreground">Hosts working hours are converted to your local timezone.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Calendar selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Available Dates</label>
                    <div className="grid grid-cols-4 gap-1 border border-border/20 p-2 rounded-xl bg-secondary/5 h-48 overflow-y-auto">
                      {daysInMonth.map((d, i) => {
                        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        const isSelected = selectedDate === dateStr
                        return (
                          <button
                            key={i}
                            onClick={() => handleDateSelect(dateStr)}
                            className={`flex flex-col items-center justify-center p-2 rounded-lg text-xs font-semibold transition-all border ${
                              isSelected
                                ? 'bg-primary border-primary text-primary-foreground shadow-md shadow-primary/20'
                                : 'bg-transparent border-transparent hover:border-border hover:bg-secondary/20'
                            }`}
                          >
                            <span className="text-[9px] uppercase text-muted-foreground font-medium">{d.toLocaleDateString('en', { weekday: 'short' })}</span>
                            <span className="text-sm">{d.getDate()}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Slot selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Available Slots</label>
                    {selectedDate ? (
                      <div className="grid grid-cols-2 gap-2 h-48 overflow-y-auto border border-border/20 p-2 rounded-xl bg-secondary/5">
                        {slots.map((s, i) => {
                          const isSelected = selectedSlot === s
                          return (
                            <button
                              key={i}
                              onClick={() => setSelectedSlot(s)}
                              className={`py-2 px-3 rounded-lg text-xs font-mono transition-all border ${
                                isSelected
                                  ? 'bg-primary border-primary text-primary-foreground shadow-md shadow-primary/20'
                                  : 'bg-transparent border-border/30 hover:border-primary/50'
                              }`}
                            >
                              {s}
                            </button>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="h-48 border border-dashed border-border/30 rounded-xl flex items-center justify-center text-xs text-muted-foreground text-center p-4">
                        Please select a date on the left to show open timeslots.
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    disabled={!selectedDate || !selectedSlot}
                    onClick={() => setStep(2)}
                    className="w-full md:w-auto text-xs"
                  >
                    Confirm Time Slot <ArrowRight className="ml-2 h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: Attendee Details Form */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between pb-2 border-b border-border/20">
                  <button onClick={() => setStep(1)} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-white">
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to slotting
                  </button>
                  <span className="text-[10px] font-mono text-primary">{selectedDate} at {selectedSlot}</span>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={attendeeName}
                      onChange={e => setAttendeeName(e.target.value)}
                      placeholder="e.g. Marcus Brody"
                      className="w-full bg-secondary/20 border border-border/40 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Your Email Address</label>
                    <input
                      type="email"
                      required
                      value={attendeeEmail}
                      onChange={e => setAttendeeEmail(e.target.value)}
                      placeholder="marcus@example.com"
                      className="w-full bg-secondary/20 border border-border/40 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Additional Notes</label>
                    <textarea
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="Share anything that will help prepare for the meeting..."
                      className="w-full h-20 bg-secondary/20 border border-border/40 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-white resize-none"
                    />
                  </div>

                  <Button type="submit" className="w-full text-xs">
                    {isPaid ? 'Proceed to Secure Payment' : 'Confirm Scheduling Request'}
                  </Button>
                </form>
              </motion.div>
            )}

            {/* STEP 3: Payment Checkout Simulator */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between pb-2 border-b border-border/20">
                  <button onClick={() => setStep(2)} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-white">
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to details
                  </button>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Due: {price}</span>
                </div>

                <div className="space-y-2 text-center py-2 bg-secondary/10 border border-border/20 rounded-xl">
                  <CreditCard className="h-8 w-8 text-primary mx-auto" />
                  <div>
                    <h3 className="text-xs font-bold text-white">Stripe Payment Sandbox</h3>
                    <p className="text-[10px] text-muted-foreground">Type any test card details below to complete your checkout.</p>
                  </div>
                </div>

                <form onSubmit={handlePaymentSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Credit Card Number</label>
                    <input
                      type="text"
                      required
                      maxLength={19}
                      value={cardNumber}
                      onChange={e => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full bg-secondary/20 border border-border/40 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-white font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Expiry Date</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        className="w-full bg-secondary/20 border border-border/40 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">CVC</label>
                      <input
                        type="password"
                        required
                        placeholder="123"
                        className="w-full bg-secondary/20 border border-border/40 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-white"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full text-xs gap-2">
                    Authorize & Complete Checkout {price}
                  </Button>
                </form>
              </motion.div>
            )}

            {/* STEP 4: Confirmation screen */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 text-center py-6"
              >
                <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-white tracking-tight">Meeting Scheduled successfully!</h2>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    Hi {attendeeName || 'there'}, invitation emails and calendar logs have been synchronized.
                  </p>
                </div>

                <div className="border border-border/20 bg-secondary/15 rounded-xl p-4 text-xs space-y-2 max-w-md mx-auto">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Event:</span>
                    <span className="text-white font-semibold">{title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date:</span>
                    <span className="text-white font-semibold">{selectedDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Time:</span>
                    <span className="text-white font-semibold font-mono">{selectedSlot} EST</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Meeting Link:</span>
                    <span className="text-primary font-semibold font-mono">meet.google.com/abc-defg-hij</span>
                  </div>
                </div>

                <Button onClick={() => { setStep(1); setSelectedDate(null); setSelectedSlot(null); }} variant="outline" className="text-xs">
                  Schedule another meeting
                </Button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
