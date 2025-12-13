const express = require('express')
const multer = require('multer')
const auth = require('../middleware/auth')
const controller = require('../controllers/profileController')

const router = express.Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype?.startsWith('image/')) return cb(null, true)
    return cb(new Error('Only image uploads are allowed.'))
  },
})

const avatarUpload = (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (!err) return next()
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: err.message })
    }
    return res.status(400).json({ message: err.message || 'Upload failed.' })
  })
}

router.use(auth)
router.get('/', controller.getProfile)
router.put('/', controller.updateProfile)
router.post('/avatar', avatarUpload, controller.uploadAvatar)

module.exports = router
