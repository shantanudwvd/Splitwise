const express = require('express')
const auth = require('../middleware/auth')
const controller = require('../controllers/utilityController')

const router = express.Router()

router.use(auth)
router.delete('/reset', controller.resetData)

module.exports = router
