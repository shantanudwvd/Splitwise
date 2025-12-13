const { v2: cloudinary } = require('cloudinary')
const env = require('./env')

const hasConfig = Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret)

if (hasConfig) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  })
}

module.exports = { cloudinary, hasCloudinaryConfig: hasConfig }
