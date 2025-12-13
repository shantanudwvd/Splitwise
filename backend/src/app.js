const express = require('express')
const cors = require('cors')
const env = require('./config/env')
const logger = require('./config/logger')
const authRoutes = require('./routes/authRoutes')
const participantRoutes = require('./routes/participantRoutes')
const expenseRoutes = require('./routes/expenseRoutes')
const utilityRoutes = require('./routes/utilityRoutes')
const receiptRoutes = require('./routes/receiptRoutes')
const groupRoutes = require('./routes/groupRoutes')
const preferencesRoutes = require('./routes/preferencesRoutes')
const invitationRoutes = require('./routes/invitationRoutes')
const profileRoutes = require('./routes/profileRoutes')
const budgetRoutes = require('./routes/budgetRoutes')
const friendRoutes = require('./routes/friendRoutes')
const activityRoutes = require('./routes/activityRoutes')
const chatRoutes = require('./routes/chatRoutes')
const categorizeRoutes = require('./routes/categorizeRoutes')
const insightsRoutes = require('./routes/insightsRoutes')

const app = express()

app.use(cors({
  origin: env.corsOrigin === '*' ? '*' : [env.corsOrigin, env.frontendUrl].filter(Boolean),
  credentials: true,
}))
app.use(express.json())

// Request logging
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const duration = Date.now() - start
    logger.info('request', {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: duration,
    })
  })
  next()
})

app.get('/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/auth', authRoutes)
app.use('/participants', participantRoutes)
app.use('/expenses', expenseRoutes)
app.use('/receipts', receiptRoutes)
app.use('/groups', groupRoutes)
app.use('/preferences', preferencesRoutes)
app.use('/profile', profileRoutes)
app.use('/budgets', budgetRoutes)
app.use('/friends', friendRoutes)
app.use('/activities', activityRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/categorize-expense', categorizeRoutes)
app.use('/api/generate-insights', insightsRoutes)
app.use('/api/scan-receipt', receiptRoutes)
app.use('/', invitationRoutes)
app.use('/', utilityRoutes)

// Error handler to log unexpected errors
app.use((err, _req, res, _next) => {
  logger.error('Unhandled error', { error: err })
  res.status(500).json({ message: 'Internal server error' })
})

module.exports = app
