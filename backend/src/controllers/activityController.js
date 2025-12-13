const activityModel = require('../models/activityModel')
const logger = require('../config/logger')

const listActivities = async (req, res) => {
  const { type, startDate, endDate, limit } = req.query
  
  try {
    const filters = {
      type: type || 'all',
      startDate,
      endDate,
      limit: limit ? parseInt(limit, 10) : 100,
    }
    
    const activities = await activityModel.listForUser(req.user.id, filters)
    
    res.json({
      activities: activities.map((activity) => ({
        id: activity._id.toString(),
        type: activity.type,
        description: activity.description,
        amount: activity.amount ? Number(activity.amount) : null,
        date: activity.date?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        userId: activity.userId,
      })),
    })
  } catch (error) {
    logger.error('List activities error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not load activities.' })
  }
}

const createActivity = async (req, res) => {
  const { type, description, amount, date, relatedId, relatedType } = req.body
  
  if (!type || !description) {
    return res.status(400).json({ message: 'Type and description are required.' })
  }

  try {
    const activity = await activityModel.createActivity({
      userId: req.user.id,
      type,
      description,
      amount,
      date: date || new Date().toISOString().split('T')[0],
      relatedId,
      relatedType,
    })
    
    res.status(201).json({ activity })
  } catch (error) {
    logger.error('Create activity error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not create activity.' })
  }
}

const deleteActivity = async (req, res) => {
  const { id } = req.params
  
  try {
    await activityModel.deleteActivity(id, req.user.id)
    res.json({ ok: true })
  } catch (error) {
    logger.error('Delete activity error', { error, userId: req.user.id, activityId: id })
    res.status(500).json({ message: 'Could not delete activity.' })
  }
}

module.exports = {
  listActivities,
  createActivity,
  deleteActivity,
}

