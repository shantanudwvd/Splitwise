const crypto = require('crypto')
const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('invitations')

const toObjectId = (id) => new ObjectId(id)

const createEmailInvitation = async ({ email, groupId, invitedBy }) => {
  const code = crypto.randomBytes(16).toString('hex')
  const now = new Date()
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days

  const doc = {
    email: email.toLowerCase().trim(),
    groupId: toObjectId(groupId),
    code,
    invitedBy: toObjectId(invitedBy),
    status: 'pending',
    createdAt: now,
    expiresAt,
  }

  const result = await collection().insertOne(doc)
  return {
    id: result.insertedId.toString(),
    email: doc.email,
    groupId: doc.groupId.toString(),
    code: doc.code,
    invitedBy: doc.invitedBy.toString(),
    status: doc.status,
    createdAt: doc.createdAt,
    expiresAt: doc.expiresAt,
  }
}

const findByCode = async (code) => {
  const invitation = await collection().findOne({ code })
  if (!invitation) return null

  return {
    id: invitation._id.toString(),
    email: invitation.email,
    groupId: invitation.groupId.toString(),
    code: invitation.code,
    invitedBy: invitation.invitedBy.toString(),
    status: invitation.status,
    createdAt: invitation.createdAt,
    expiresAt: invitation.expiresAt,
  }
}

const getPendingInvitationsByEmail = async (email) => {
  const emailLower = email.toLowerCase().trim()
  const invitations = await collection()
    .find({
      email: emailLower,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    })
    .toArray()

  return invitations.map((inv) => ({
    id: inv._id.toString(),
    email: inv.email,
    groupId: inv.groupId.toString(),
    code: inv.code,
    invitedBy: inv.invitedBy.toString(),
    status: inv.status,
    createdAt: inv.createdAt,
    expiresAt: inv.expiresAt,
  }))
}

const acceptInvitation = async (code, userId) => {
  const invitation = await collection().findOne({ code })
  if (!invitation) return null

  if (invitation.status !== 'pending') return null
  if (new Date(invitation.expiresAt) < new Date()) {
    await collection().updateOne({ _id: invitation._id }, { $set: { status: 'expired' } })
    return null
  }

  await collection().updateOne(
    { _id: invitation._id },
    { $set: { status: 'accepted', acceptedAt: new Date() } },
  )

  return {
    id: invitation._id.toString(),
    email: invitation.email,
    groupId: invitation.groupId.toString(),
    code: invitation.code,
  }
}

const getInvitationsByGroup = async (groupId) => {
  const invitations = await collection()
    .find({ groupId: toObjectId(groupId) })
    .sort({ createdAt: -1 })
    .toArray()

  return invitations.map((inv) => ({
    id: inv._id.toString(),
    email: inv.email,
    groupId: inv.groupId.toString(),
    code: inv.code,
    invitedBy: inv.invitedBy.toString(),
    status: inv.status,
    createdAt: inv.createdAt,
    expiresAt: inv.expiresAt,
  }))
}

module.exports = {
  createEmailInvitation,
  findByCode,
  getPendingInvitationsByEmail,
  acceptInvitation,
  getInvitationsByGroup,
}

