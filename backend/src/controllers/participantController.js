const participantsModel = require('../models/participantModel')
const expensesModel = require('../models/expenseModel')
const logger = require('../config/logger')

const listParticipants = async (req, res) => {
  try {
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
  if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required.' })
  const nameLower = name.trim().toLowerCase()
  try {
    const duplicate = await participantsModel.findDuplicate(req.user.id, nameLower)
    if (duplicate) return res.status(409).json({ message: 'Participant already exists.' })

    const participant = await participantsModel.createParticipant(req.user.id, name.trim())
    logger.info('Create participant', { userId: req.user.id, participantId: participant.id })
    res.status(201).json({ participant })
  } catch (error) {
    logger.error('Create participant error', { error })
    res.status(500).json({ message: 'Could not add participant.' })
  }
}

const deleteParticipant = async (req, res) => {
  const { id } = req.params
  try {
    await participantsModel.deleteParticipant(req.user.id, id)
    await expensesModel.removeParticipantFromExpenses(req.user.id, id)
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
