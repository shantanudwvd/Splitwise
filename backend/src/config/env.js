require('dotenv').config()

const env = {
  port: parseInt(process.env.PORT ?? '4000', 10),
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017',
  mongoDb: process.env.MONGODB_DB ?? 'splitwise_app',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
}

module.exports = env
