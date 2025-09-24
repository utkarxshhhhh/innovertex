import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, publicProcedure, protectedProcedure, organizerProcedure } from '../trpc'


export const hackathonsRouter = router({
  list: publicProcedure
    .input(
      z.object({
        search: z.string().optional(),
        tags: z.array(z.string()).optional(),
        status: z.enum(['DRAFT', 'PUBLISHED', 'ONGOING', 'CLOSED']).optional(),
        page: z.number().min(1).default(1),
        perPage: z.number().min(1).max(100).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      const { search, tags, status, page, perPage } = input
      const skip = (page - 1) * perPage

      const where = {
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
          ],
        }),
        ...(tags && tags.length > 0 && {
          tags: { contains: tags[0] }, // Simple contains search for SQLite
        }),
        ...(status && { status }),
      }

      const [hackathons, total] = await Promise.all([
        ctx.db.hackathon.findMany({
          where,
          skip,
          take: perPage,
          orderBy: { createdAt: 'desc' },
          include: {
            organizer: {
              select: { id: true, name: true, avatarUrl: true },
            },
            _count: {
              select: { teams: true, submissions: true },
            },
          },
        }),
        ctx.db.hackathon.count({ where }),
      ])

      return {
        hackathons,
        pagination: {
          page,
          perPage,
          total,
          totalPages: Math.ceil(total / perPage),
        },
      }
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const hackathon = await ctx.db.hackathon.findUnique({
        where: { slug: input.slug },
        include: {
          organizer: {
            select: { id: true, name: true, avatarUrl: true },
          },
          announcements: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          _count: {
            select: { teams: true, submissions: true },
          },
        },
      })

      if (!hackathon) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Hackathon not found',
        })
      }

      return hackathon
    }),

  create: organizerProcedure
    .input(
      z.object({
        title: z.string().min(3),
        slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
        description: z.string().min(10),
        coverImage: z.string().url().optional(),
        startDate: z.date(),
        endDate: z.date(),
        timezone: z.string().default('UTC'),
        tags: z.array(z.string()).transform(tags => JSON.stringify(tags)),
        capacity: z.number().positive().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (input.endDate <= input.startDate) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'End date must be after start date',
        })
      }

      const existingSlug = await ctx.db.hackathon.findUnique({
        where: { slug: input.slug },
      })

      if (existingSlug) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Slug already exists',
        })
      }

      const hackathon = await ctx.db.hackathon.create({
        data: {
          ...input,
          organizerId: ctx.session.user.id,
        },
        include: {
          organizer: {
            select: { id: true, name: true, avatarUrl: true },
          },
        },
      })

      return hackathon
    }),

  update: organizerProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(3).optional(),
        description: z.string().min(10).optional(),
        coverImage: z.string().url().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        timezone: z.string().optional(),
        tags: z.array(z.string()).optional().transform(tags => tags ? JSON.stringify(tags) : undefined),
        capacity: z.number().positive().optional(),
        status: z.enum(['DRAFT', 'PUBLISHED', 'ONGOING', 'CLOSED']).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input

      const hackathon = await ctx.db.hackathon.findUnique({
        where: { id },
      })

      if (!hackathon) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Hackathon not found',
        })
      }

      if (hackathon.organizerId !== ctx.session.user.id && ctx.session.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Not authorized to update this hackathon',
        })
      }

      const updatedHackathon = await ctx.db.hackathon.update({
        where: { id },
        data: updateData,
        include: {
          organizer: {
            select: { id: true, name: true, avatarUrl: true },
          },
        },
      })

      return updatedHackathon
    }),

  register: protectedProcedure
    .input(z.object({ hackathonId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const hackathon = await ctx.db.hackathon.findUnique({
        where: { id: input.hackathonId },
        include: { _count: { select: { teams: true } } },
      })

      if (!hackathon) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Hackathon not found',
        })
      }

      if (hackathon.status !== 'PUBLISHED') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Hackathon is not open for registration',
        })
      }

      if (hackathon.capacity && hackathon._count.teams >= hackathon.capacity) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Hackathon is at capacity',
        })
      }

      // Check if user is already registered
      const existingTeam = await ctx.db.teamMember.findFirst({
        where: {
          userId: ctx.session.user.id,
          team: { hackathonId: input.hackathonId },
        },
      })

      if (existingTeam) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Already registered for this hackathon',
        })
      }

      // Create a team for the user
      const team = await ctx.db.team.create({
        data: {
          name: `${ctx.session.user.name}'s Team`,
          hackathonId: input.hackathonId,
          leaderId: ctx.session.user.id,
          members: {
            create: {
              userId: ctx.session.user.id,
              role: 'LEADER',
            },
          },
        },
        include: {
          members: {
            include: { user: true },
          },
        },
      })

      return team
    }),
})