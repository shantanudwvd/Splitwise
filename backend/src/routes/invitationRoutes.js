const express = require('express')
const auth = require('../middleware/auth')
const { verifyInvite, getPendingInvitations } = require('../controllers/invitationController')

const router = express.Router()

router.get('/invite/:code', verifyInvite)
router.get('/invitations/pending', auth, getPendingInvitations)

module.exports = router

