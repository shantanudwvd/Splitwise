const logger = require('../config/logger')
const { getGroupInsights } = require('../services/groupInsights')
const groupModel = require('../models/groupModel')

const getInsights = async (req, res) => {
  const groupIdParam = req.params.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  const { startDate, endDate } = req.query
  try {
    const groups = await groupModel.listForUser(req.user.id)
    const memberGroupIds = groups.map((g) => g._id.toString())
    if (groupId && !memberGroupIds.includes(groupId)) {
      return res.status(403).json({ message: 'Not allowed for this group.' })
    }
    const { insights, summary } = await getGroupInsights({
      userId: req.user.id,
      groupId,
      startDate,
      endDate,
      memberGroupIds,
    })
    res.json({ insights, summary })
  } catch (error) {
    logger.error('Group insights error', {
      error,
      groupId: groupIdParam,
      userId: req.user.id,
    })
    res.status(500).json({ message: 'Could not load insights.' })
  }
}

module.exports = { getInsights }
