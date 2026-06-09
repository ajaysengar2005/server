import express from 'express'
import Newsletter from '../models/Newsletter.js'

const router = express.Router()

// POST /api/newsletter — Subscribe email
router.post('/', async (req, res, next) => {
  try {
    const { email } = req.body

    if (!email?.trim()) {
      return res.status(400).json({ message: 'Email is required' })
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' })
    }

    const existing = await Newsletter.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(200).json({ message: 'Already subscribed' })
    }

    await Newsletter.create({ email: email.trim() })

    res.status(201).json({ message: 'Subscribed successfully' })
  } catch (err) {
    next(err)
  }
})

export default router
