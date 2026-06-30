import { router, publicProcedure, protectedProcedure } from "../trpc"
import { z } from "zod"

export const bookingRouter = router({
  list: protectedProcedure.query(async () => {
    return [
      {
        id: "1",
        title: "Initial Sync",
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        status: "CONFIRMED",
        attendeeName: "Alice Miller"
      }
    ]
  }),
  create: publicProcedure
    .input(z.object({
      eventTypeId: z.string(),
      hostId: z.string(),
      startTime: z.string(),
      endTime: z.string(),
      name: z.string(),
      email: z.string().email(),
      notes: z.string().optional()
    }))
    .mutation(async ({ input }) => {
      return {
        id: "new-booking-uuid",
        ...input,
        status: "PENDING"
      }
    })
})
