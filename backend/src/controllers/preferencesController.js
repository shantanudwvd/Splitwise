const users = require('../models/userModel')
const logger = require('../config/logger')

const defaultPreferences = {
  currency: 'USD',
  autoIncludePayer: true,
  showSettlements: true,
  notificationsEnabled: true,
  notifyGroupAdds: true,
  notifyExpenseChanges: true,
  notifyNews: false,
  allowSuggestions: true,
  timezone: 'UTC',
  language: 'en',
}

const allowedKeys = Object.keys(defaultPreferences)

const getPreferences = async (req, res) => {
  try {
    const saved = await users.getPreferences(req.user.id)
    const merged = { ...defaultPreferences, ...(saved || {}) }
    res.json({ preferences: merged })
  } catch (error) {
    logger.error('Get preferences error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not load preferences.' })
  }
}

const updatePreferences = async (req, res) => {
  try {
    const incoming = {}
    allowedKeys.forEach((key) => {
      if (key in req.body) incoming[key] = req.body[key]
    })
    const next = { ...defaultPreferences, ...incoming }
    await users.updatePreferences(req.user.id, next)
    res.json({ preferences: next })
  } catch (error) {
    logger.error('Update preferences error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not save preferences.' })
  }
}

module.exports = { getPreferences, updatePreferences, defaultPreferences }
