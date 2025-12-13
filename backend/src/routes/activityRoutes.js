const express = require('express')
const auth = require('../middleware/auth')
const controller = require('../controllers/activityController')

const router = express.Router()

router.use(auth)
router.get('/', controller.listActivities)
router.post('/', controller.createActivity)
router.delete('/:id', controller.deleteActivity)

module.exports = router

