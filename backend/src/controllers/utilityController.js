const expensesModel = require('../models/expenseModel')
const logger = require('../config/logger')

const resetData = async (req, res) => {
  try {
    await expensesModel.resetForUser(req.user.id)
    logger.info('Reset data', { userId: req.user.id })
    res.json({ ok: true })
  } catch (error) {
    logger.error('Reset error', { error })
    res.status(500).json({ message: 'Could not reset data.' })
  }
}

module.exports = {
  resetData,
}
