const express = require('express')
const auth = require('../middleware/auth')
const { generateInsights } = require('../controllers/insightsController')

const router = express.Router()

router.use(auth)
router.post('/', generateInsights)

module.exports = router

