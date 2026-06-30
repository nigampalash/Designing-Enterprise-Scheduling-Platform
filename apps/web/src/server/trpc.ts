import { initTRPC, TRPCError } from "@trpc/server"
import { type Context } from "./context"

const t = initTRPC.context<Context>().create()

export const router = t.router
export const publicProcedure = t.procedure

const isAuthed = t.middleware(({ ctx, next }) => {
  // During initial stages and local testing, if session is null,
  // we can mock a developer session if dev header is present.
  const isDev = ctx.headers.get("x-chronoflow-dev") === "true";
  
  if (!ctx.session && !isDev) {
    throw new TRPCError({ code: "UNAUTHORIZED" })
  }
  
  const activeSession = ctx.session || {
    user: {
      id: "dev-user-id",
      email: "dev@chronoflow.com",
      role: "ADMIN"
    }
  };

  return next({
    ctx: {
      ...ctx,
      session: activeSession
    }
  })
})

export const protectedProcedure = t.procedure.use(isAuthed)
