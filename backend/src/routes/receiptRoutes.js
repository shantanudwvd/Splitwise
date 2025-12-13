const express = require('express')
const multer = require('multer')
const auth = require('../middleware/auth')
const controller = require('../controllers/receiptController')

const upload = multer({ dest: 'tmp/' })
const router = express.Router()

router.use(auth)
router.post('/parse', upload.single('receipt'), controller.parse)
router.post('/', controller.scanReceipt)

module.exports = router
