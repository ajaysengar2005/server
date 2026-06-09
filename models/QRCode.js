import mongoose from 'mongoose'

const VALID_TYPES = ['url', 'wifi', 'email', 'phone', 'location', 'text', 'vcard']

const qrCodeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: {
        values: VALID_TYPES,
        message: 'Invalid QR code type',
      },
      required: [true, 'Type is required'],
    },
    value: {
      type: String,
      required: [true, 'Value is required'],
    },
    fields: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    title: {
      type: String,
      trim: true,
      default: '',
    },
    customization: {
      fgColor: { type: String, default: '#00d26a' },
      bgColor: { type: String, default: '#050816' },
      size:    { type: Number, default: 256 },
      level:   { type: String, default: 'M' },
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
)

export default mongoose.model('QRCode', qrCodeSchema)
