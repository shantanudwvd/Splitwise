const express = require('express')
const auth = require('../middleware/auth')
const {
  listGroups,
  createGroup,
  createInvite,
  acceptInvite,
} = require('../controllers/groupController')
const { getSplitRuleSuggestions } = require('../controllers/ruleController')
const { getInsights } = require('../controllers/insightsController')
const { getSuspiciousExpenses } = require('../controllers/anomalyController')

const router = express.Router()

router.use(auth)
router.get('/', listGroups)
router.post('/', createGroup)
router.post('/invitations/accept', acceptInvite)
router.post('/:groupId/invitations', createInvite)
router.get('/:groupId/split-rule-suggestions', getSplitRuleSuggestions)
router.get('/:groupId/insights', getInsights)
router.get('/:groupId/suspicious-expenses', getSuspiciousExpenses)

module.exports = router
