const groupModel = require('../models/groupModel')
const invitationModel = require('../models/invitationModel')
const emailService = require('../services/emailService')
const userModel = require('../models/userModel')
const activityModel = require('../models/activityModel')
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
        members: group.memberIds || [],
        color: group.color || '#10B981',
        icon: group.icon || '🏠',
        createdAt: group.createdAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
      })),
    })
  } catch (error) {
    logger.error('List groups error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not load groups.' })
  }
}

const createGroup = async (req, res) => {
  const { name, color, icon, members } = req.body
  if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required.' })
  try {
    const group = await groupModel.createGroup(req.user.id, name.trim(), {
      color: color || '#10B981',
      icon: icon || '🏠',
      members: members && Array.isArray(members) ? [req.user.id, ...members] : [req.user.id],
    })
    const savedGroup = await groupModel.findById(group.id)
    
    // Create activity
    try {
      await activityModel.createActivity({
        userId: req.user.id,
        type: 'group_created',
        description: `You created "${savedGroup.name}" group`,
        date: savedGroup.createdAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        relatedId: savedGroup._id.toString(),
        relatedType: 'group',
      })
    } catch (activityError) {
      logger.warn('Failed to create activity', { error: activityError })
    }
    
    res.status(201).json({
      group: {
        id: savedGroup._id.toString(),
        name: savedGroup.name,
        ownerId: savedGroup.ownerId,
        memberCount: Array.isArray(savedGroup.memberIds) ? savedGroup.memberIds.length : 0,
        members: savedGroup.memberIds || [],
        color: savedGroup.color || '#10B981',
        icon: savedGroup.icon || '🏠',
        createdAt: savedGroup.createdAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
      },
    })
  } catch (error) {
    logger.error('Create group error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not create group.' })
  }
}

const updateGroup = async (req, res) => {
  const { id } = req.params
  const { name, color, icon } = req.body
  
  try {
    const group = await groupModel.findById(id)
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' })
    }
    
    if (group.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Only the owner can update the group.' })
    }
    
    const updated = await groupModel.updateGroup(id, req.user.id, { name, color, icon })
    res.json({
      group: {
        id: updated._id.toString(),
        name: updated.name,
        ownerId: updated.ownerId,
        memberCount: Array.isArray(updated.memberIds) ? updated.memberIds.length : 0,
        members: updated.memberIds || [],
        color: updated.color || '#10B981',
        icon: updated.icon || '🏠',
        createdAt: updated.createdAt?.toISOString().split('T')[0],
      },
    })
  } catch (error) {
    logger.error('Update group error', { error, userId: req.user.id, groupId: id })
    res.status(500).json({ message: 'Could not update group.' })
  }
}

const deleteGroup = async (req, res) => {
  const { id } = req.params
  
  try {
    const group = await groupModel.findById(id)
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' })
    }
    
    if (group.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Only the owner can delete the group.' })
    }
    
    await groupModel.deleteGroup(id, req.user.id)
    res.json({ ok: true })
  } catch (error) {
    logger.error('Delete group error', { error, userId: req.user.id, groupId: id })
    res.status(500).json({ message: 'Could not delete group.' })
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

const inviteByEmail = async (req, res) => {
  const { groupId } = req.params
  const { email } = req.body

  if (!email || !email.trim()) {
    return res.status(400).json({ message: 'Email is required.' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ message: 'Invalid email format.' })
  }

  try {
    const member = await groupModel.isMember(groupId, req.user.id)
    if (!member) {
      return res.status(403).json({ message: 'Not allowed for this group.' })
    }

    const group = await groupModel.findById(groupId)
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' })
    }

    const inviter = await userModel.findById(req.user.id)
    if (!inviter) {
      return res.status(404).json({ message: 'User not found.' })
    }

    const invitation = await invitationModel.createEmailInvitation({
      email: email.trim(),
      groupId,
      invitedBy: req.user.id,
    })

    const emailResult = await emailService.sendInvitationEmail(
      invitation.email,
      invitation.code,
      group.name,
      inviter.name,
    )

    if (!emailResult.success) {
      logger.warn('Failed to send invitation email', {
        email: invitation.email,
        code: invitation.code,
        error: emailResult.error,
      })
      return res.status(500).json({
        message: 'Invitation created but email could not be sent.',
        invitation: {
          code: invitation.code,
          email: invitation.email,
        },
      })
    }

    logger.info('Email invitation created and sent', {
      email: invitation.email,
      groupId,
      invitedBy: req.user.id,
      code: invitation.code,
    })

    res.status(201).json({
      invitation: {
        id: invitation.id,
        email: invitation.email,
        code: invitation.code,
        status: invitation.status,
        expiresAt: invitation.expiresAt,
      },
    })
  } catch (error) {
    logger.error('Invite by email error', { error, userId: req.user.id, groupId, email })
    res.status(500).json({ message: 'Could not create email invitation.' })
  }
}

module.exports = {
  listGroups,
  createGroup,
  updateGroup,
  deleteGroup,
  createInvite,
  acceptInvite,
  inviteByEmail,
}
