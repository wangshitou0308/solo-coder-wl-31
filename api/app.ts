/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import booksRoutes from './routes/books.js'
import inventoryRoutes from './routes/inventory.js'
import posRoutes from './routes/pos.js'
import membersRoutes from './routes/members.js'
import eventsRoutes from './routes/events.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/books', booksRoutes)
app.use('/api/inventory', inventoryRoutes)
app.use('/api/pos', posRoutes)
app.use('/api/members', membersRoutes)
app.use('/api/events', eventsRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      code: 0,
      data: { status: 'ok' },
      message: 'success',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    code: 500,
    data: null,
    message: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    code: 404,
    data: null,
    message: 'API not found',
  })
})

export default app
