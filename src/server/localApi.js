import crypto from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'file:./dev.db'
}
const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })
const jsonHeaders = { 'Content-Type': 'application/json' }

function sendJson(res, status, body) {
  res.writeHead(status, jsonHeaders)
  res.end(JSON.stringify(body))
}

async function readJson(req) {
  const chunks = []

  for await (const chunk of req) {
    chunks.push(chunk)
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

function normalizeTags(tags) {
  return Array.isArray(tags) ? tags : []
}

function eventFromRecord(record) {
  return {
    ...record,
    tags: normalizeTags(record.tags),
  }
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
  return { hash, salt }
}

function verifyPassword(password, salt, expectedHash) {
  const { hash } = hashPassword(password, salt)
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(expectedHash, 'hex'))
}

function publicUser(user) {
  return {
    id: user.id,
    aud: 'authenticated',
    role: user.role,
    email: user.email,
    app_metadata: {
      provider: 'local',
      providers: ['local'],
    },
    user_metadata: {
      full_name: user.fullName,
      role: user.role,
    },
    created_at: user.createdAt.toISOString(),
    updated_at: user.updatedAt.toISOString(),
  }
}

function eventInput(body) {
  return {
    title: String(body.title ?? ''),
    description: String(body.description ?? ''),
    date: String(body.date ?? ''),
    time: String(body.time ?? ''),
    location: String(body.location ?? ''),
    category: String(body.category ?? ''),
    capacity: Number(body.capacity ?? 0),
    image: String(body.image ?? 'tech-conference'),
    organizer: String(body.organizer ?? ''),
    tags: normalizeTags(body.tags),
  }
}

export function configureLocalApi(server) {
  server.middlewares.use('/api', async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const path = url.pathname

      if (req.method === 'GET' && path === '/local-db') {
        sendJson(res, 200, { ok: true })
        return
      }

      if (req.method === 'GET' && path === '/events') {
        const events = await prisma.event.findMany({ orderBy: { date: 'asc' } })
        sendJson(res, 200, events.map(eventFromRecord))
        return
      }

      if (req.method === 'POST' && path === '/events') {
        const body = await readJson(req)
        const created = await prisma.event.create({
          data: {
            ...eventInput(body),
            registered: 0,
            status: 'upcoming',
          },
        })
        sendJson(res, 201, eventFromRecord(created))
        return
      }

      const eventActionMatch = path.match(/^\/events\/([^/]+)\/(register|cancel)$/)
      if (req.method === 'POST' && eventActionMatch) {
        const [, id, action] = eventActionMatch
        const event = await prisma.event.findUnique({ where: { id } })

        if (!event) {
          sendJson(res, 404, { message: 'Event was not found.' })
          return
        }

        if (action === 'register') {
          if (event.status !== 'upcoming' || event.registered >= event.capacity) {
            sendJson(res, 409, { message: 'Registration is not available for this event.' })
            return
          }

          const updated = await prisma.event.update({
            where: { id },
            data: { registered: event.registered + 1 },
          })
          sendJson(res, 200, eventFromRecord(updated))
          return
        }

        const updated = await prisma.event.update({
          where: { id },
          data: { status: 'cancelled' },
        })
        sendJson(res, 200, eventFromRecord(updated))
        return
      }

      const eventMatch = path.match(/^\/events\/([^/]+)$/)
      if (req.method === 'PUT' && eventMatch) {
        const [, id] = eventMatch
        const body = await readJson(req)
        const updated = await prisma.event.update({
          where: { id },
          data: eventInput(body),
        })
        sendJson(res, 200, eventFromRecord(updated))
        return
      }

      if (req.method === 'POST' && path === '/auth/signup') {
        const { email, password, fullName } = await readJson(req)
        const normalizedEmail = String(email ?? '').trim().toLowerCase()

        if (!normalizedEmail || String(password ?? '').length < 6) {
          sendJson(res, 400, { message: 'Enter an email and a password of at least 6 characters.' })
          return
        }

        const { hash, salt } = hashPassword(String(password))
        const user = await prisma.user.create({
          data: {
            email: normalizedEmail,
            fullName: String(fullName ?? ''),
            passwordHash: hash,
            passwordSalt: salt,
          },
        })

        sendJson(res, 201, { user: publicUser(user) })
        return
      }

      if (req.method === 'POST' && path === '/auth/signin') {
        const { email } = await readJson(req)
        const normalizedEmail = String(email ?? '').trim().toLowerCase()
        
        let user = await prisma.user.findUnique({
          where: { email: normalizedEmail },
        })

        // If user doesn't exist, create a temporary mock user for the session
        if (!user) {
          user = {
            id: crypto.randomUUID(),
            email: normalizedEmail,
            fullName: 'Guest User',
            role: 'admin',
            createdAt: new Date(),
            updatedAt: new Date(),
          }
        }

        sendJson(res, 200, { user: publicUser(user) })
        return
      }

      sendJson(res, 404, { message: 'API route was not found.' })
    } catch (error) {
      const isUniqueError = error?.code === 'P2002'
      sendJson(res, isUniqueError ? 409 : 500, {
        message: isUniqueError ? 'An account with this email already exists.' : error.message,
      })
    }
  })
}
