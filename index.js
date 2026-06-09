import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import qrRoutes from './routes/qrcodes.js'
import newsletterRoutes from './routes/newsletter.js'

// ── Validate required env vars ────────────────────────────────────────────────
if (!process.env.MONGO_URI) {
  console.error('❌  MONGO_URI is not set in .env — exiting.')
  process.exit(1)
}
if (!process.env.JWT_SECRET) {
  console.error('❌  JWT_SECRET is not set in .env — exiting.')
  process.exit(1)
}

const PORT = process.env.PORT || 5000
const app = express()

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)
app.use(express.json())

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/qrcodes', qrRoutes)
app.use('/api/newsletter', newsletterRoutes)

// ── 404 for unknown routes ────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// ── Global error handler ──────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Internal server error' })
})

// ── Connect to MongoDB, then start server ────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅  MongoDB connected')
    app.listen(PORT, () => console.log(`🚀  Server running on http://localhost:${PORT}`))
  })
  .catch((err) => {
    console.error('❌  MongoDB connection failed:', err.message)
    process.exit(1)
  })
