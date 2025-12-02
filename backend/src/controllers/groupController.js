const groupModel = require('../models/groupModel')
const logger = require('../config/logger')

const listGroups = async (req, res) => {
  try {
    const groups = await groupModel.listForUser(req.user.id)
    res.json({
      groups: groups.map((group) => ({
        id: group._id.toString(),
        name: group.name,
        ownerId: group.ownerId,
        memberCount: Array.isArray(group.memberIds) ? group.memberIds.length : 0,
      })),
    })
  } catch (error) {
    logger.error('List groups error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not load groups.' })
  }
}

const createGroup = async (req, res) => {
  const { name } = req.body
  if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required.' })
  try {
    const group = await groupModel.createGroup(req.user.id, name.trim())
    res.status(201).json({
      group: {
        id: group._id.toString(),
        name: group.name,
        ownerId: group.ownerId,
        memberCount: Array.isArray(group.memberIds) ? group.memberIds.length : 0,
      },
    })
  } catch (error) {
    logger.error('Create group error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not create group.' })
  }
}

const createInvite = async (req, res) => {
  const { groupId } = req.params
  try {
    const member = await groupModel.isMember(groupId, req.user.id)
    if (!member) return res.status(403).json({ message: 'Not allowed for this group.' })
    const invite = await groupModel.addInviteCode(groupId, req.user.id)
    res.status(201).json({ invite })
  } catch (error) {
    logger.error('Create invite error', { error, userId: req.user.id, groupId })
    res.status(500).json({ message: 'Could not create invite.' })
  }
}

const acceptInvite = async (req, res) => {
  const { code } = req.body
  if (!code) return res.status(400).json({ message: 'Invite code is required.' })
  try {
    const group = await groupModel.findByInviteCode(code)
    if (!group) return res.status(404).json({ message: 'Invite not found.' })
    const match = (group.inviteCodes || []).find((entry) => entry.code === code)
    if (!match) return res.status(404).json({ message: 'Invite not found.' })
    if (match.expiresAt && new Date(match.expiresAt) < new Date()) {
      return res.status(410).json({ message: 'Invite expired.' })
    }
    await groupModel.addMember(group._id, req.user.id)
    const refreshed = await groupModel.findById(group._id)
    res.json({
      group: {
        id: refreshed._id.toString(),
        name: refreshed.name,
        ownerId: refreshed.ownerId,
        memberCount: Array.isArray(refreshed.memberIds) ? refreshed.memberIds.length : 0,
      },
    })
  } catch (error) {
    logger.error('Accept invite error', { error, userId: req.user.id, code })
    res.status(500).json({ message: 'Could not accept invite.' })
  }
}

module.exports = {
  listGroups,
  createGroup,
  createInvite,
  acceptInvite,
}
