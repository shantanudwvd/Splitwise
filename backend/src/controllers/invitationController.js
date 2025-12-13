const invitationModel = require('../models/invitationModel')
const groupModel = require('../models/groupModel')
const userModel = require('../models/userModel')
const logger = require('../config/logger')

const verifyInvite = async (req, res) => {
  const { code } = req.params

  if (!code) {
    return res.status(400).json({ message: 'Invite code is required.' })
  }

  try {
    const invitation = await invitationModel.findByCode(code)

    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found.' })
    }

    if (invitation.status !== 'pending') {
      return res.status(410).json({
        message: 'Invitation already used or expired.',
        status: invitation.status,
      })
    }

    if (new Date(invitation.expiresAt) < new Date()) {
      await invitationModel.acceptInvitation(code, null)
      return res.status(410).json({ message: 'Invitation expired.' })
    }

    const group = await groupModel.findById(invitation.groupId)
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' })
    }

    const inviter = await userModel.findById(invitation.invitedBy)
    if (!inviter) {
      return res.status(404).json({ message: 'Inviter not found.' })
    }

    res.json({
      invitation: {
        code: invitation.code,
        email: invitation.email,
        expiresAt: invitation.expiresAt,
      },
      group: {
        id: group._id.toString(),
        name: group.name,
      },
      inviter: {
        id: inviter._id.toString(),
        name: inviter.name,
      },
    })
  } catch (error) {
    logger.error('Verify invite error', { error, code })
    res.status(500).json({ message: 'Could not verify invitation.' })
  }
}

const getPendingInvitations = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    const invitations = await invitationModel.getPendingInvitationsByEmail(user.emailLower)

    const invitationsWithDetails = await Promise.all(
      invitations.map(async (inv) => {
        const group = await groupModel.findById(inv.groupId)
        const inviter = await userModel.findById(inv.invitedBy)
        return {
          id: inv.id,
          email: inv.email,
          code: inv.code,
          status: inv.status,
          createdAt: inv.createdAt,
          expiresAt: inv.expiresAt,
          group: group
            ? {
                id: group._id.toString(),
                name: group.name,
              }
            : null,
          inviter: inviter
            ? {
                id: inviter._id.toString(),
                name: inviter.name,
              }
            : null,
        }
      }),
    )

    res.json({ invitations: invitationsWithDetails })
  } catch (error) {
    logger.error('Get pending invitations error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not load pending invitations.' })
  }
}

module.exports = {
  verifyInvite,
  getPendingInvitations,
}

