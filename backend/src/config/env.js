require('dotenv').config()

const env = {
  port: parseInt(process.env.PORT ?? '4000', 10),
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017',
  mongoDb: process.env.MONGODB_DB ?? 'splitwise_app',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  awsRegion: process.env.AWS_REGION ?? 'us-east-1',
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID,
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  emailFrom: process.env.EMAIL_FROM ?? 'noreply@splitwise.com',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  openaiApiKey: process.env.OPENAI_API_KEY,
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
  nodeEnv: process.env.NODE_ENV ?? 'development',
}

module.exports = env
