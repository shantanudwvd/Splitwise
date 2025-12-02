const app = require('./app')
const env = require('./config/env')
const { connectDb, closeDb } = require('./config/database')
const logger = require('./config/logger')

const start = async () => {
  try {
    await connectDb()
    app.listen(env.port, () => {
      logger.info(`API running on http://localhost:${env.port}`)
    })
  } catch (error) {
    logger.error('Failed to start server', { error })
    process.exit(1)
  }
}

start()

process.on('SIGINT', async () => {
  await closeDb()
  logger.info('Received SIGINT, shutting down.')
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await closeDb()
  logger.info('Received SIGTERM, shutting down.')
  process.exit(0)
})
