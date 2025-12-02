const logger = require('../config/logger')
const { suggestSplitRulesForGroup } = require('../services/splitRuleSuggester')
const groupModel = require('../models/groupModel')

const getSplitRuleSuggestions = async (req, res) => {
  const groupIdParam = req.params.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  try {
    const groups = await groupModel.listForUser(req.user.id)
    const memberGroupIds = groups.map((g) => g._id.toString())
    if (groupId && !memberGroupIds.includes(groupId)) {
      return res.status(403).json({ message: 'Not allowed for this group.' })
    }
    const { rules, notes } = await suggestSplitRulesForGroup(req.user.id, groupId, memberGroupIds)
    res.json({ rules, notes })
  } catch (error) {
    logger.error('Split rule suggestion error', { error, groupId: groupIdParam, userId: req.user.id })
    res.status(500).json({ message: 'Could not load rule suggestions.' })
  }
}

module.exports = { getSplitRuleSuggestions }
