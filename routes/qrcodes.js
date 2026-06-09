import express from 'express'
import mongoose from 'mongoose'
import QRCode from '../models/QRCode.js'
import authMiddleware from '../middleware/auth.js'

const router = express.Router()

const VALID_TYPES = ['url', 'wifi', 'email', 'phone', 'location', 'text', 'vcard']

// All routes below require a valid JWT
router.use(authMiddleware)

// ── POST /api/qrcodes — Save a QR code ───────────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { type, value, customization, fields, title } = req.body

    if (!type || !value) {
      return res.status(400).json({ message: 'Type and value are required' })
    }

    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ message: 'Invalid QR code type' })
    }

    const qr = await QRCode.create({
      userId: req.userId,
      type,
      value,
      fields: fields ?? {},
      title: title?.trim() ?? '',
      customization: {
        fgColor: customization?.fgColor ?? '#00d26a',
        bgColor: customization?.bgColor ?? '#050816',
        size:    customization?.size    ?? 256,
        level:   customization?.level   ?? 'M',
      },
    })

    res.status(201).json(qr)
  } catch (err) {
    next(err)
  }
})

// ── GET /api/qrcodes — Get all QR codes for the logged-in user ───────────────
router.get('/', async (req, res, next) => {
  try {
    const codes = await QRCode.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json(codes)
  } catch (err) {
    next(err)
  }
})

// ── GET /api/qrcodes/:id — Get a single QR code ──────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid QR code id' })
    }

    const qr = await QRCode.findOne({ _id: id, userId: req.userId })
    if (!qr) {
      return res.status(404).json({ message: 'QR code not found' })
    }

    res.json(qr)
  } catch (err) {
    next(err)
  }
})

// ── PATCH /api/qrcodes/:id — Update QR code ──────────────────────────────────
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const { type, value, customization, fields, title } = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid QR code id' })
    }

    const updates = {}
    if (type) {
      if (!VALID_TYPES.includes(type)) {
        return res.status(400).json({ message: 'Invalid QR code type' })
      }
      updates.type = type
    }
    if (value) updates.value = value
    if (fields) updates.fields = fields
    if (title !== undefined) updates.title = title.trim()
    if (customization) {
      updates.customization = {
        fgColor: customization.fgColor ?? '#00d26a',
        bgColor: customization.bgColor ?? '#050816',
        size: customization.size ?? 256,
        level: customization.level ?? 'M',
      }
    }

    const qr = await QRCode.findOneAndUpdate(
      { _id: id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    )

    if (!qr) {
      return res.status(404).json({ message: 'QR code not found' })
    }

    res.json(qr)
  } catch (err) {
    next(err)
  }
})

// ── DELETE /api/qrcodes/:id — Delete a QR code ───────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid QR code id' })
    }

    const qr = await QRCode.findOneAndDelete({ _id: id, userId: req.userId })

    if (!qr) {
      return res.status(404).json({ message: 'QR code not found' })
    }

    res.json({ message: 'QR code deleted' })
  } catch (err) {
    next(err)
  }
})

export default router
