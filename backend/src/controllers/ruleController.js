const logger = require('../config/logger')
const { suggestSplitRulesForGroup } = require('../services/splitRuleSuggester')

const getSplitRuleSuggestions = async (req, res) => {
  const groupIdParam = req.params.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  try {
    const { rules, notes } = await suggestSplitRulesForGroup(req.user.id, groupId)
    res.json({ rules, notes })
  } catch (error) {
    logger.error('Split rule suggestion error', { error, groupId: groupIdParam, userId: req.user.id })
    res.status(500).json({ message: 'Could not load rule suggestions.' })
  }
}

module.exports = { getSplitRuleSuggestions }
