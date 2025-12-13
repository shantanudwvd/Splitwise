const { Readable } = require('stream')
const users = require('../models/userModel')
const logger = require('../config/logger')
const { cloudinary, hasCloudinaryConfig } = require('../config/cloudinary')

const getProfile = async (req, res) => {
  try {
    const profile = await users.getProfile(req.user.id)
    if (!profile) return res.status(404).json({ message: 'User not found.' })
    res.json({ user: profile })
  } catch (error) {
    logger.error('Get profile error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not load profile.' })
  }
}

const updateProfile = async (req, res) => {
  try {
    const updates = {}
    if ('phone' in req.body) {
      const phone = req.body.phone
      updates.phone = typeof phone === 'string' ? phone.trim() : phone ?? null
    }
    if ('avatarUrl' in req.body) {
      const avatarUrl = req.body.avatarUrl
      updates.avatarUrl = typeof avatarUrl === 'string' ? avatarUrl.trim() : avatarUrl ?? null
    }
    const profile = await users.updateProfile(req.user.id, updates)
    res.json({ user: profile })
  } catch (error) {
    logger.error('Update profile error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not save profile.' })
  }
}

const uploadAvatar = async (req, res) => {
  try {
    if (!hasCloudinaryConfig) {
      return res.status(500).json({ message: 'Cloudinary is not configured.' })
    }

    const file = req.file
    if (!file) return res.status(400).json({ message: 'No file uploaded.' })

    const uploadResult = await new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          folder: 'splitwise/avatars',
          public_id: `user_${req.user.id}`,
          overwrite: true,
          invalidate: true,
          resource_type: 'image',
          transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
        },
        (error, result) => {
          if (error) return reject(error)
          return resolve(result)
        },
      )

      Readable.from([file.buffer]).pipe(upload)
    })

    const avatarUrl = uploadResult?.secure_url
    if (!avatarUrl) return res.status(500).json({ message: 'Upload failed.' })

    const profile = await users.updateProfile(req.user.id, { avatarUrl })
    return res.json({ user: profile })
  } catch (error) {
    logger.error('Upload avatar error', { error, userId: req.user.id })
    return res.status(500).json({ message: 'Could not upload avatar.' })
  }
}

module.exports = { getProfile, updateProfile, uploadAvatar }
