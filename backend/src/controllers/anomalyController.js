const logger = require('../config/logger')
const { detectSuspiciousExpenses } = require('../services/anomalyDetector')
const groupModel = require('../models/groupModel')

const getSuspiciousExpenses = async (req, res) => {
  const groupIdParam = req.params.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  const daysBack = Number(req.query.daysBack) || undefined
  try {
    const groups = await groupModel.listForUser(req.user.id)
    const memberGroupIds = groups.map((g) => g._id.toString())
    if (groupId && !memberGroupIds.includes(groupId)) {
      return res.status(403).json({ message: 'Not allowed for this group.' })
    }
    const flags = await detectSuspiciousExpenses({
      userId: req.user.id,
      groupId,
      daysBack,
      memberGroupIds,
    })
    res.json({ flags })
  } catch (error) {
    logger.error('Suspicious expenses detection failed', {
      error,
      userId: req.user.id,
      groupId: groupIdParam,
    })
    res.status(500).json({ message: 'Could not check for suspicious expenses.' })
  }
}

module.exports = { getSuspiciousExpenses }
