const express = require('express')
const auth = require('../middleware/auth')
const controller = require('../controllers/friendController')

const router = express.Router()

router.use(auth)
router.get('/', controller.listFriends)
router.post('/', controller.createFriend)
router.put('/:id', controller.updateFriend)
router.delete('/:id', controller.deleteFriend)
router.post('/:id/settle', controller.settleUp)

module.exports = router

