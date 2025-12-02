const express = require('express')
const auth = require('../middleware/auth')
const { getSplitRuleSuggestions } = require('../controllers/ruleController')

const router = express.Router()

router.use(auth)
router.get('/:groupId/split-rule-suggestions', getSplitRuleSuggestions)

module.exports = router
