const express = require('express')
const auth = require('../middleware/auth')
const { getSplitRuleSuggestions } = require('../controllers/ruleController')
const { getInsights } = require('../controllers/insightsController')

const router = express.Router()

router.use(auth)
router.get('/:groupId/split-rule-suggestions', getSplitRuleSuggestions)
router.get('/:groupId/insights', getInsights)

module.exports = router
