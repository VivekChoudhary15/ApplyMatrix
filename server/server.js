// Sentry must be initialised before anything else is imported
import './config/instrument.js'
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import * as Sentry from '@sentry/node'
import { clerkMiddleware } from '@clerk/express'
import connectDB from './config/db.js'
import connectCloudinary from './config/cloudinary.js'
import { clerkWebhook } from './controllers/webhooks.js'
import userRoutes from './routes/userRoutes.js'
import companyRoutes from './routes/companyRoutes.js'
import jobRoutes from './routes/jobRoutes.js'

// Initialize express
const app = express()

// Connect to MongoDB and Cloudinary
await connectDB()
connectCloudinary()

// Clerk webhooks need the raw body for signature verification,
// so this route is registered before express.json()
app.post('/webhooks', express.raw({ type: 'application/json' }), clerkWebhook)

// Middleware
app.use(cors())
app.use(express.json())
app.use(clerkMiddleware())

// Routes
app.get('/', (req, res) => {
  res.send('API is running')
})

app.use('/api/company', companyRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/users', userRoutes)

// Unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

// Sentry error handling middleware
Sentry.setupExpressErrorHandler(app)

// Fallback error handler (e.g. multer file size errors)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' })
})

// Port
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
