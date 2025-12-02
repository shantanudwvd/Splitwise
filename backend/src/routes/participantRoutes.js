const express = require('express')
const auth = require('../middleware/auth')
const controller = require('../controllers/participantController')

const router = express.Router()

router.use(auth)
router.get('/', controller.listParticipants)
router.post('/', controller.createParticipant)
router.delete('/:id', controller.deleteParticipant)

module.exports = router
