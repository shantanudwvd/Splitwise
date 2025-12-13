const express = require('express')
const auth = require('../middleware/auth')
const controller = require('../controllers/chatController')

const router = express.Router()

router.use(auth)
router.post('/', controller.chat)

module.exports = router

