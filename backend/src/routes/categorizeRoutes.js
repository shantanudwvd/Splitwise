const express = require('express')
const auth = require('../middleware/auth')
const controller = require('../controllers/categorizeController')

const router = express.Router()

router.use(auth)
router.post('/', controller.categorizeExpense)

module.exports = router

