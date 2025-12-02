const express = require('express')
const auth = require('../middleware/auth')
const { getSplitRuleSuggestions } = require('../controllers/ruleController')
const { getInsights } = require('../controllers/insightsController')
const { getSuspiciousExpenses } = require('../controllers/anomalyController')

const router = express.Router()

router.use(auth)
router.get('/:groupId/split-rule-suggestions', getSplitRuleSuggestions)
router.get('/:groupId/insights', getInsights)
router.get('/:groupId/suspicious-expenses', getSuspiciousExpenses)

module.exports = router
