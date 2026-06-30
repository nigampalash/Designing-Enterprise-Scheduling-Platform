import { prisma } from '@chronoflow/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function createTRPCContext(opts: { headers: Headers }) {
  const session = await getServerSession(authOptions)
  return {
    prisma,
    session,
    headers: opts.headers
  }
}

export type Context = Awaited<ReturnType<typeof createTRPCContext>>
