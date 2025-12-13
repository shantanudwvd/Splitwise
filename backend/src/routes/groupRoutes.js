const express = require('express')
const auth = require('../middleware/auth')
const {
  listGroups,
  createGroup,
  updateGroup,
  deleteGroup,
  createInvite,
  acceptInvite,
  inviteByEmail,
} = require('../controllers/groupController')
const { getSplitRuleSuggestions } = require('../controllers/ruleController')
const { getInsights } = require('../controllers/insightsController')
const { getSuspiciousExpenses } = require('../controllers/anomalyController')

const router = express.Router()

router.use(auth)
router.get('/', listGroups)
router.post('/', createGroup)
router.put('/:id', updateGroup)
router.delete('/:id', deleteGroup)
router.post('/invitations/accept', acceptInvite)
router.post('/:groupId/invitations', createInvite)
router.post('/:groupId/invitations/email', inviteByEmail)
router.get('/:groupId/split-rule-suggestions', getSplitRuleSuggestions)
router.get('/:groupId/insights', getInsights)
router.get('/:groupId/suspicious-expenses', getSuspiciousExpenses)

module.exports = router
