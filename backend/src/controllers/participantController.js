const participantsModel = require('../models/participantModel')
const expensesModel = require('../models/expenseModel')
const groupModel = require('../models/groupModel')
const logger = require('../config/logger')

const listParticipants = async (req, res) => {
  const groupIdParam = req.query.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  try {
    if (groupId) {
      const allowed = await groupModel.isMember(groupId, req.user.id)
      if (!allowed) return res.status(403).json({ message: 'Not allowed for this group.' })
      const rows = await participantsModel.listForGroup(groupId)
      logger.info('List participants (group)', {
        userId: req.user.id,
        count: rows.length,
        groupId,
      })
      const participants = rows.map((row) => ({ id: row._id.toString(), name: row.name }))
      return res.json({ participants })
    }

    const rows = await participantsModel.listForUser(req.user.id)
    logger.info('List participants', { userId: req.user.id, count: rows.length })
    const participants = rows.map((row) => ({ id: row._id.toString(), name: row.name }))
    res.json({ participants })
  } catch (error) {
    logger.error('List participants error', { error })
    res.status(500).json({ message: 'Could not load participants.' })
  }
}

const createParticipant = async (req, res) => {
  const { name } = req.body
  const groupIdParam = req.body.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required.' })
  const nameLower = name.trim().toLowerCase()
  try {
    if (groupId) {
      const allowed = await groupModel.isMember(groupId, req.user.id)
      if (!allowed) return res.status(403).json({ message: 'Not allowed for this group.' })
    }

    const duplicate = await participantsModel.findDuplicate(req.user.id, nameLower, groupId)
    if (duplicate) return res.status(409).json({ message: 'Participant already exists.' })

    const participant = await participantsModel.createParticipant(req.user.id, name.trim(), groupId)
    logger.info('Create participant', { userId: req.user.id, participantId: participant.id })
    res.status(201).json({ participant })
  } catch (error) {
    logger.error('Create participant error', { error })
    res.status(500).json({ message: 'Could not add participant.' })
  }
}

const deleteParticipant = async (req, res) => {
  const { id } = req.params
  const groupIdParam = req.query.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  try {
    const memberGroups = groupId ? [groupId] : []
    if (groupId) {
      const allowed = await groupModel.isMember(groupId, req.user.id)
      if (!allowed) return res.status(403).json({ message: 'Not allowed for this group.' })
    }
    await participantsModel.deleteParticipant(req.user.id, id, memberGroups)
    await expensesModel.removeParticipantFromExpenses(req.user.id, id, memberGroups)
    logger.info('Delete participant', { userId: req.user.id, participantId: id })
    res.json({ ok: true })
  } catch (error) {
    logger.error('Delete participant error', { error })
    res.status(500).json({ message: 'Could not delete participant.' })
  }
}

module.exports = {
  listParticipants,
  createParticipant,
  deleteParticipant,
}
