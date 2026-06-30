import { Queue, Worker, Job } from 'bullmq'
import Redis from 'ioredis'

// Gracefully connect to Redis if URL is defined, otherwise fallback to mock jobs processing logs
const redisUrl = process.env.REDIS_URL
let redisConnection: Redis | null = null

if (redisUrl) {
  try {
    redisConnection = new Redis(redisUrl, { maxRetriesPerRequest: null })
  } catch (e) {
    console.warn("Failed to connect to Redis. Queue service running in Mock mode.", e)
  }
}

export function getQueueName(name: string): string {
  return `chronoflow_queue_${name}`
}

/**
 * Enterprise Queue Manager supporting Redis (BullMQ) or Mock in-memory execution fallback
 */
export class ChronoFlowQueueManager {
  private queues: Record<string, Queue | null> = {}

  constructor() {
    const queueNames = ['calendar-sync', 'notifications', 'billing', 'ai-processing']
    for (const name of queueNames) {
      if (redisConnection) {
        this.queues[name] = new Queue(getQueueName(name), { connection: redisConnection as any })
      } else {
        this.queues[name] = null
      }
    }
  }

  /**
   * Adds job to targeted background worker queue.
   */
  async addJob(queueName: string, jobName: string, data: any) {
    const queue = this.queues[queueName]
    if (queue) {
      await queue.add(jobName, data, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 }
      })
      console.log(`[BULLMQ] Enqueued job "${jobName}" to "${queueName}"`)
    } else {
      // Mock execution fallback: run immediately in microtask queue
      console.log(`[MOCK WORKER] Enqueued job "${jobName}" (Immediate Execute):`, data)
      setTimeout(async () => {
        await this.processMockJob(queueName, jobName, data)
      }, 500)
    }
  }

  /**
   * Mock job execution processor
   */
  private async processMockJob(queueName: string, jobName: string, data: any) {
    console.log(`[MOCK WORKER] Processing job "${jobName}" from queue "${queueName}"...`)
    switch (queueName) {
      case 'notifications':
        console.log(`[MOCK WORKER SUCCESS] Sent mail reminder to attendee ${data.email || 'guest'}`)
        break
      case 'calendar-sync':
        console.log(`[MOCK WORKER SUCCESS] Google Calendar sync completed for user ID: ${data.userId}`)
        break
      default:
        console.log(`[MOCK WORKER SUCCESS] Job executed successfully.`)
    }
  }
}

// Global queue manager export
export const queueManager = new ChronoFlowQueueManager()

/**
 * Real Worker Processor loop runner.
 * Used in container execution (docker app instances).
 */
export function startWorkerLoop() {
  if (!redisConnection) {
    console.log("Redis not connected. Background worker loop running in simulated mode.")
    return
  }

  const worker = new Worker(
    getQueueName('notifications'),
    async (job: Job) => {
      console.log(`[BULLMQ WORKER] Processing notifications job #${job.id}: ${job.name}`)
      // Business logic mapping goes here
      return { success: true }
    },
    { connection: redisConnection as any }
  )

  worker.on('completed', job => {
    console.log(`[BULLMQ WORKER COMPLETE] Job #${job.id} finished successfully.`)
  })

  worker.on('failed', (job, err) => {
    console.error(`[BULLMQ WORKER ERROR] Job #${job?.id} failed: ${err.message}`)
  })
}
