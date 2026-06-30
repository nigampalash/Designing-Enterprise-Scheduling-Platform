'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Calendar,
  Clock,
  Settings,
  Users,
  Bot,
  CreditCard,
  Bell,
  ArrowRight,
  Search,
  Plus,
  Link2,
  CheckCircle2,
  MessageSquare,
  Sparkles,
  User,
  Sliders,
  Check,
  CalendarDays,
  Shield,
  Activity
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { trpc } from '@/utils/trpc'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'bookings' | 'ai' | 'integrations' | 'settings'>('overview')
  const [aiPrompt, setAiPrompt] = useState('')
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    { role: 'assistant', text: 'Hi! I am your ChronoFlow AI assistant. Ask me to schedule meetings, find free times, or summarize action items.' }
  ])
  const [aiRunning, setAiRunning] = useState(false)

  // Quick stats mock data
  const stats = [
    { title: 'Total Bookings', value: '142', change: '+12% from last month', icon: Calendar },
    { title: 'Completion Rate', value: '96.4%', change: '+1.2% from last month', icon: CheckCircle2 },
    { title: 'Revenue Generated', value: '$4,850.00', change: '+24% from last month', icon: CreditCard },
    { title: 'Time Saved (AI)', value: '18.4 hrs', change: 'Optimized via buffers', icon: Sparkles }
  ]

  // Bookings mock data
  const bookings = [
    { id: 'b1', title: 'Product Design Align', host: 'Alex Rivers', attendee: 'Sarah Jenkins', time: 'Tomorrow, 10:00 AM - 10:45 AM', type: '45 min meeting', status: 'CONFIRMED' },
    { id: 'b2', title: 'Paid Consultation', host: 'Alex Rivers', attendee: 'Marcus Brody', time: 'Wednesday, 2:00 PM - 3:00 PM', type: 'Paid 1h session', status: 'CONFIRMED', price: '$150' },
    { id: 'b3', title: 'Engineering Handoff', host: 'Alex Rivers', attendee: 'Dev Team', time: 'Friday, 3:30 PM - 4:00 PM', type: '30 min collective', status: 'PENDING' }
  ]

  // Event types mock data
  const eventTypes = [
    { id: 'e1', title: '15m Quick Chat', slug: '15m-chat', duration: 15, type: 'SOLO', isActive: true, description: 'Quick check-in or intro call.' },
    { id: 'e2', title: '30m Consulting Session', slug: 'consulting', duration: 30, type: 'SOLO', isActive: true, price: '$75', description: 'One-on-one paid technical advisory consultation.' },
    { id: 'e3', title: 'Design Review', slug: 'design-review', duration: 45, type: 'COLLECTIVE', isActive: true, description: 'Collective review with Design and Product leads.' },
    { id: 'e4', title: 'Developer Interview', slug: 'dev-interview', duration: 60, type: 'ROUND_ROBIN', isActive: false, description: 'Technical screening round with engineering managers.' }
  ]

  const aiAskMutation = trpc.ai.ask.useMutation()

  const handleAiCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!aiPrompt.trim()) return

    const userText = aiPrompt
    setChatMessages(prev => [...prev, { role: 'user', text: userText }])
    setAiPrompt('')
    setAiRunning(true)

    try {
      const response = await aiAskMutation.mutateAsync({ prompt: userText })
      setChatMessages(prev => [...prev, { role: 'assistant', text: response.message }])
    } catch (err) {
      // Local development/unauthorized session bypass logs
      let reply = "I couldn't verify that action. Try saying 'Schedule a meeting with Sarah next Tuesday at 3pm'."
      if (userText.toLowerCase().includes('schedule') || userText.toLowerCase().includes('book')) {
        reply = "📅 Done! [Local Dev Simulation] I've provisioned a 30m slot for next Tuesday afternoon and blocked off your 15m pre-meeting buffer. Invitation emails have been prepared."
      } else if (userText.toLowerCase().includes('free') || userText.toLowerCase().includes('avail')) {
        reply = "💡 [Local Dev Simulation] Based on your preferences, the best overlapping slots for your team next week are Wednesday between 2:00 PM and 4:30 PM EST."
      } else if (userText.toLowerCase().includes('summarize') || userText.toLowerCase().includes('meeting')) {
        reply = "📝 [Local Dev Simulation] Here is the AI summary of your last meeting: We agreed to finalize the DB schema (Assigned to Alex) and configure Stripe hooks."
      }
      setChatMessages(prev => [...prev, { role: 'assistant', text: reply }])
    } finally {
      setAiRunning(false)
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* 1. Sidebar Nav */}
      <aside className="w-64 border-r border-border/40 bg-card/45 backdrop-blur-md flex flex-col justify-between p-4">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-2 px-2 py-3 mb-6">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-md shadow-primary/20">
              CF
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight tracking-tight text-white">ChronoFlow</h1>
              <span className="text-[10px] text-muted-foreground font-mono">v1.0.0 Enterprise</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'overview'
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Calendar className="h-4 w-4" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'events'
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Sliders className="h-4 w-4" />
              Event Types
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'bookings'
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Clock className="h-4 w-4" />
              Bookings
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'ai'
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Bot className="h-4 w-4" />
              AI Assistant
            </button>
            <button
              onClick={() => setActiveTab('integrations')}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'integrations'
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Link2 className="h-4 w-4" />
              Integrations
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                activeTab === 'settings'
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Settings className="h-4 w-4" />
              Settings
            </button>
          </nav>
        </div>

        {/* User Card */}
        <div className="border-t border-border/40 pt-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold">
            AR
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate text-white">Alex Rivers</p>
            <p className="text-[10px] text-muted-foreground truncate">alex@chronoflow.com</p>
          </div>
        </div>
      </aside>

      {/* 2. Main Content Wrapper */}
      <main className="flex-1 flex flex-col overflow-hidden bg-background">
        {/* Header */}
        <header className="h-14 border-b border-border/40 px-6 flex items-center justify-between bg-card/10 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">{activeTab}</span>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Ask AI or search... (⌘K)"
                className="w-full bg-secondary/50 border border-border/40 rounded-lg py-1.5 pl-8 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent placeholder:text-muted-foreground"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary animate-pulse" />
            </Button>
            <div className="h-4 w-[1px] bg-border/40" />
            <div className="flex items-center gap-1 bg-secondary/50 border border-border/40 px-2 py-1 rounded-lg">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] text-muted-foreground font-mono">Server Active</span>
            </div>
          </div>
        </header>

        {/* Dynamic Pages */}
        <section className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* PAGE: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Title Bar */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">Welcome back, Alex</h2>
                      <p className="text-xs text-muted-foreground">Monitor your real-time bookings, payment pipelines, and scheduling optimization status.</p>
                    </div>
                    <Button variant="default" className="gap-2">
                      <Plus className="h-4 w-4" /> Create Event Type
                    </Button>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {stats.map((s, idx) => {
                      const Icon = s.icon
                      return (
                        <Card key={idx} className="glass">
                          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-xs font-medium text-muted-foreground">{s.title}</CardTitle>
                            <Icon className="h-4 w-4 text-primary" />
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold text-white">{s.value}</div>
                            <p className="text-[10px] text-emerald-500 mt-1">{s.change}</p>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>

                  {/* Split Layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Bookings List */}
                    <div className="lg:col-span-2 space-y-4">
                      <Card className="glass">
                        <CardHeader>
                          <CardTitle className="text-sm font-semibold text-white">Upcoming Bookings</CardTitle>
                          <CardDescription className="text-xs">Your next meetings scheduled for confirmation and check-in.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {bookings.map(b => (
                            <div key={b.id} className="flex items-center justify-between p-3 rounded-lg border border-border/20 bg-secondary/15 hover:bg-secondary/35 transition-all">
                              <div className="flex items-start gap-3">
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs">
                                  {b.price ? '$' : '1:1'}
                                </div>
                                <div>
                                  <h4 className="text-xs font-semibold text-white">{b.title}</h4>
                                  <p className="text-[10px] text-muted-foreground">{b.attendee} &bull; {b.time}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                  b.status === 'CONFIRMED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                                }`}>
                                  {b.status}
                                </span>
                                <Button variant="outline" size="sm" className="h-7 text-[10px]">Manage</Button>
                              </div>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    </div>

                    {/* Right: AI Quick Scheduler */}
                    <div className="space-y-4">
                      <Card className="glass border-primary/20">
                        <CardHeader className="flex flex-row items-center gap-2 pb-2">
                          <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                          <CardTitle className="text-sm font-semibold text-white">AI Quick Scheduler</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-[10px] text-muted-foreground">Type a natural language instruction below to let ChronoFlow book and optimize schedules instantly.</p>
                          <form onSubmit={handleAiCommandSubmit} className="space-y-2">
                            <textarea
                              value={aiPrompt}
                              onChange={e => setAiPrompt(e.target.value)}
                              placeholder="e.g. 'Schedule a 30m design review with Sarah tomorrow at 10am'"
                              className="w-full h-20 bg-secondary/30 border border-border/40 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent placeholder:text-muted-foreground resize-none"
                            />
                            <Button type="submit" loading={aiRunning} className="w-full text-xs h-8">
                              Execute AI Sync
                            </Button>
                          </form>
                          <div className="border-t border-border/20 pt-3">
                            <h5 className="text-[10px] font-semibold text-white mb-1">Last AI Decision:</h5>
                            <p className="text-[10px] text-muted-foreground font-mono bg-secondary/20 p-2 rounded border border-border/10">
                              Auto-shifted Friday standup by 30 mins to avoid 1h buffer conflict with client demo.
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE: EVENT TYPES */}
              {activeTab === 'events' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">Event Types</h2>
                      <p className="text-xs text-muted-foreground">Configure durations, payments, location services, and approval logic for public booking links.</p>
                    </div>
                    <Button variant="default" className="gap-2">
                      <Plus className="h-4 w-4" /> Create New Event
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {eventTypes.map(e => (
                      <Card key={e.id} className={`glass ${!e.isActive ? 'opacity-60' : ''}`}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold text-white">{e.title}</CardTitle>
                            <span className="text-[10px] bg-secondary px-2 py-0.5 rounded-full font-semibold text-muted-foreground uppercase">{e.type}</span>
                          </div>
                          <CardDescription className="text-xs mt-1">{e.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between text-xs border-b border-border/20 pb-2">
                            <span className="text-muted-foreground">Duration</span>
                            <span className="text-white font-mono">{e.duration} mins</span>
                          </div>
                          <div className="flex items-center justify-between text-xs border-b border-border/20 pb-2">
                            <span className="text-muted-foreground">Payment</span>
                            <span className="text-white font-mono">{e.price ? e.price : 'Free'}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Slug Link</span>
                            <span className="text-primary font-mono select-all">chronoflow.com/alex/{e.slug}</span>
                          </div>
                        </CardContent>
                        <CardFooter className="flex items-center justify-between pt-4 border-t border-border/20 bg-secondary/10">
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" className="h-7 text-[10px]">Edit Settings</Button>
                            <Button variant="ghost" size="sm" className="h-7 text-[10px] gap-1"><Link2 className="h-3 w-3" /> Copy Link</Button>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className={`h-2 w-2 rounded-full ${e.isActive ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
                            <span className="text-[10px] text-muted-foreground font-semibold">{e.isActive ? 'Active' : 'Disabled'}</span>
                          </div>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* PAGE: BOOKINGS */}
              {activeTab === 'bookings' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Bookings History</h2>
                    <p className="text-xs text-muted-foreground">Audit, reschedule, or cancel active meetings and payments.</p>
                  </div>

                  <Card className="glass">
                    <CardHeader>
                      <div className="flex items-center gap-2 border-b border-border/20 pb-2">
                        <Button variant="default" size="sm" className="h-7 text-[10px]">Upcoming</Button>
                        <Button variant="ghost" size="sm" className="h-7 text-[10px] text-muted-foreground hover:text-white">Past</Button>
                        <Button variant="ghost" size="sm" className="h-7 text-[10px] text-muted-foreground hover:text-white">Pending Approval</Button>
                        <Button variant="ghost" size="sm" className="h-7 text-[10px] text-muted-foreground hover:text-white">Canceled</Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {bookings.map(b => (
                        <div key={b.id} className="flex items-center justify-between p-4 rounded-xl border border-border/20 bg-secondary/10 hover:bg-secondary/20 transition-all">
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-white">{b.title}</h4>
                            <p className="text-[10px] text-muted-foreground">{b.attendee} &bull; {b.time}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[9px] bg-secondary px-1.5 py-0.5 rounded font-semibold text-muted-foreground">{b.type}</span>
                              {b.price && <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-semibold">{b.price} paid</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" className="h-8 text-[10px] hover:border-amber-500/40 hover:text-amber-400">Reschedule</Button>
                            <Button variant="outline" size="sm" className="h-8 text-[10px] hover:border-rose-500/40 hover:text-rose-400">Cancel</Button>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* PAGE: AI ASSISTANT */}
              {activeTab === 'ai' && (
                <div className="space-y-6 max-w-3xl mx-auto">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2"><Sparkles className="h-6 w-6 text-primary" /> AI Assistant</h2>
                    <p className="text-xs text-muted-foreground">Interact with ChronoFlow scheduling intelligence using plain language commands.</p>
                  </div>

                  <Card className="glass h-[420px] flex flex-col justify-between">
                    <CardContent className="p-4 flex-1 overflow-y-auto space-y-4">
                      {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-md rounded-xl p-3 text-xs leading-relaxed ${
                            msg.role === 'user'
                              ? 'bg-primary text-primary-foreground font-medium'
                              : 'bg-secondary/40 border border-border/20 text-muted-foreground'
                          }`}>
                            {msg.text}
                          </div>
                        </div>
                      ))}
                      {aiRunning && (
                        <div className="flex justify-start">
                          <div className="flex items-center gap-1 rounded-xl p-3 bg-secondary/40 border border-border/20 text-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="p-3 border-t border-border/20 bg-secondary/10">
                      <form onSubmit={handleAiCommandSubmit} className="flex w-full gap-2">
                        <input
                          type="text"
                          value={aiPrompt}
                          onChange={e => setAiPrompt(e.target.value)}
                          placeholder="Type an command like: 'Reschedule Sarah to 2pm next Wednesday'"
                          className="flex-1 bg-secondary/30 border border-border/40 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent placeholder:text-muted-foreground"
                        />
                        <Button type="submit" loading={aiRunning} size="sm" className="text-xs h-9 px-4">Send</Button>
                      </form>
                    </CardFooter>
                  </Card>
                </div>
              )}

              {/* PAGE: INTEGRATIONS */}
              {activeTab === 'integrations' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Integrations</h2>
                    <p className="text-xs text-muted-foreground">Link external services for calendar feeds, videoconferencing links, payment checkouts, and notifications.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Integration Card: Google Calendar */}
                    <Card className="glass">
                      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold text-xs">G</div>
                          <CardTitle className="text-xs font-bold text-white">Google Calendar</CardTitle>
                        </div>
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      </CardHeader>
                      <CardContent className="pt-2">
                        <p className="text-[10px] text-muted-foreground">Sync availability blocks, check busy periods, and generate invites.</p>
                      </CardContent>
                      <CardFooter className="pt-4 border-t border-border/20 flex justify-between bg-secondary/5">
                        <span className="text-[10px] text-emerald-400 font-semibold">Linked (primary)</span>
                        <Button variant="outline" size="sm" className="h-7 text-[10px]">Disconnect</Button>
                      </CardFooter>
                    </Card>

                    {/* Integration Card: Stripe */}
                    <Card className="glass">
                      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold text-xs">S</div>
                          <CardTitle className="text-xs font-bold text-white">Stripe Checkout</CardTitle>
                        </div>
                        <span className="h-2 w-2 rounded-full bg-zinc-600" />
                      </CardHeader>
                      <CardContent className="pt-2">
                        <p className="text-[10px] text-muted-foreground">Configure paid consultations, billing, invoices, and deposits.</p>
                      </CardContent>
                      <CardFooter className="pt-4 border-t border-border/20 flex justify-between bg-secondary/5">
                        <span className="text-[10px] text-muted-foreground">Not connected</span>
                        <Button variant="default" size="sm" className="h-7 text-[10px]">Connect</Button>
                      </CardFooter>
                    </Card>

                    {/* Integration Card: Slack */}
                    <Card className="glass">
                      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-yellow-500/10 flex items-center justify-center text-yellow-400 font-bold text-xs">Sl</div>
                          <CardTitle className="text-xs font-bold text-white">Slack Notifications</CardTitle>
                        </div>
                        <span className="h-2 w-2 rounded-full bg-zinc-600" />
                      </CardHeader>
                      <CardContent className="pt-2">
                        <p className="text-[10px] text-muted-foreground">Post confirmed booking summaries to designated Slack channels.</p>
                      </CardContent>
                      <CardFooter className="pt-4 border-t border-border/20 flex justify-between bg-secondary/5">
                        <span className="text-[10px] text-muted-foreground">Not connected</span>
                        <Button variant="default" size="sm" className="h-7 text-[10px]">Connect</Button>
                      </CardFooter>
                    </Card>
                  </div>
                </div>
              )}

              {/* PAGE: SETTINGS */}
              {activeTab === 'settings' && (
                <div className="space-y-6 max-w-3xl">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Account & Availability Settings</h2>
                    <p className="text-xs text-muted-foreground">Define your schedule templates, default buffer hours, and security configurations.</p>
                  </div>

                  <Card className="glass">
                    <CardHeader>
                      <CardTitle className="text-sm font-semibold text-white">Weekly Availability Schedule</CardTitle>
                      <CardDescription className="text-xs">Your standard working hours when booking slots are allowed.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs border-b border-border/20 pb-3">
                          <div className="flex items-center gap-3">
                            <span className="h-2.5 w-2.5 rounded bg-primary" />
                            <span className="font-semibold text-white w-24">{day}</span>
                          </div>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="bg-secondary/40 border border-border/20 px-2.5 py-1 rounded">09:00 AM</span>
                            <span className="text-muted-foreground">to</span>
                            <span className="bg-secondary/40 border border-border/20 px-2.5 py-1 rounded">05:00 PM</span>
                          </div>
                          <span className="text-emerald-400 font-semibold text-[10px]">Available</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </div>
  )
}
