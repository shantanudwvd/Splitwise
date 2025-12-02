const logger = require('../config/logger')
const { getGroupInsights } = require('../services/groupInsights')

const getInsights = async (req, res) => {
  const groupIdParam = req.params.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  const { startDate, endDate } = req.query
  try {
    const { insights, summary } = await getGroupInsights({
      userId: req.user.id,
      groupId,
      startDate,
      endDate,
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
