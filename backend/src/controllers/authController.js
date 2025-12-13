const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const env = require('../config/env')
const users = require('../models/userModel')
const invitationModel = require('../models/invitationModel')
const groupModel = require('../models/groupModel')
const logger = require('../config/logger')

const signToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    env.jwtSecret,
    { expiresIn: '30d' },
  )

const signup = async (req, res) => {
  const { name, email, password, inviteCode } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' })
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' })
  }

  const emailLower = email.trim().toLowerCase()
  try {
    const existing = await users.findByEmailLower(emailLower)
    if (existing) {
      return res.status(409).json({ message: 'Email already registered.' })
    }
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await users.createUser({
      name: name.trim(),
      email: email.trim(),
      emailLower,
      passwordHash,
    })
    logger.info('User signed up', { userId: user.id, email: user.email })

    // Auto-join groups from pending invitations
    const joinedGroups = []
    try {
      const pendingInvitations = await invitationModel.getPendingInvitationsByEmail(emailLower)

      for (const invitation of pendingInvitations) {
        try {
          const accepted = await invitationModel.acceptInvitation(invitation.code, user.id)
          if (accepted) {
            await groupModel.acceptEmailInvitation(invitation.groupId, user.id)
            const group = await groupModel.findById(invitation.groupId)
            if (group) {
              joinedGroups.push({
                id: group._id.toString(),
                name: group.name,
                ownerId: group.ownerId,
                memberCount: Array.isArray(group.memberIds) ? group.memberIds.length : 0,
              })
            }
            logger.info('User auto-joined group from invitation', {
              userId: user.id,
              groupId: invitation.groupId,
              code: invitation.code,
            })
          }
        } catch (error) {
          logger.error('Error auto-joining group from invitation', {
            error,
            userId: user.id,
            invitationId: invitation.id,
          })
        }
      }

      // Also handle explicit invite code if provided
      if (inviteCode) {
        const invitation = await invitationModel.findByCode(inviteCode)
        if (invitation && invitation.email.toLowerCase() === emailLower) {
          const accepted = await invitationModel.acceptInvitation(inviteCode, user.id)
          if (accepted) {
            await groupModel.acceptEmailInvitation(invitation.groupId, user.id)
            const group = await groupModel.findById(invitation.groupId)
            if (group) {
              const groupInfo = {
                id: group._id.toString(),
                name: group.name,
                ownerId: group.ownerId,
                memberCount: Array.isArray(group.memberIds) ? group.memberIds.length : 0,
              }
              // Avoid duplicates
              if (!joinedGroups.find((g) => g.id === groupInfo.id)) {
                joinedGroups.push(groupInfo)
              }
            }
          }
        }
      }
    } catch (error) {
      logger.error('Error processing invitations during signup', { error, userId: user.id })
      // Don't fail signup if invitation processing fails
    }

    const token = signToken(user)
    res.status(201).json({
      user,
      token,
      joinedGroups: joinedGroups.length > 0 ? joinedGroups : undefined,
    })
  } catch (error) {
    logger.error('Signup error', { error })
    res.status(500).json({ message: 'Signup failed.' })
  }
}

const login = async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }
  const emailLower = email.trim().toLowerCase()
  try {
    const userDoc = await users.findByEmailLower(emailLower)
    if (!userDoc) return res.status(404).json({ message: 'Account not found.' })
    const ok = await bcrypt.compare(password, userDoc.passwordHash)
    if (!ok) return res.status(401).json({ message: 'Invalid credentials.' })

    const user = { id: userDoc._id.toString(), name: userDoc.name, email: userDoc.email }
    const token = signToken(user)
    logger.info('User login', { userId: user.id, email: user.email })
    res.json({ user, token })
  } catch (error) {
    logger.error('Login error', { error })
    res.status(500).json({ message: 'Login failed.' })
  }
}

const me = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' })
  try {
    const profile = await users.getProfile(req.user.id)
    if (!profile) return res.status(401).json({ message: 'User not found.' })
    res.json({ user: profile })
  } catch (error) {
    logger.error('Me error', { error })
    res.status(500).json({ message: 'Failed to load profile.' })
  }
}

module.exports = { signup, login, me }
