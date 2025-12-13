const crypto = require('crypto')
const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('groups')

const toObjectId = (id) => new ObjectId(id)

const listForUser = (userId) => collection().find({ memberIds: userId }).sort({ createdAt: -1 }).toArray()

const findById = (id) => collection().findOne({ _id: toObjectId(id) })

const isMember = async (groupId, userId) => {
  const group = await collection().findOne({ _id: toObjectId(groupId), memberIds: userId })
  return Boolean(group)
}

const createGroup = async (ownerId, name, options = {}) => {
  const now = new Date()
  const doc = {
    name,
    ownerId,
    memberIds: options.members || [ownerId],
    color: options.color || '#10B981',
    icon: options.icon || '🏠',
    inviteCodes: [],
    createdAt: now,
    updatedAt: now,
  }
  const result = await collection().insertOne(doc)
  return {
    id: result.insertedId.toString(),
    name: doc.name,
    ownerId: doc.ownerId,
    memberIds: doc.memberIds,
    color: doc.color,
    icon: doc.icon,
  }
}

const updateGroup = async (groupId, userId, updates) => {
  const updateDoc = {
    ...updates,
    updatedAt: new Date(),
  }
  if (updates.name) updateDoc.name = updates.name.trim()
  
  await collection().updateOne(
    { _id: toObjectId(groupId), ownerId: userId },
    { $set: updateDoc }
  )
  return findById(groupId)
}

const deleteGroup = async (groupId, userId) => {
  return collection().deleteOne({
    _id: toObjectId(groupId),
    ownerId: userId,
  })
}

const addInviteCode = async (groupId, createdBy) => {
  const code = crypto.randomBytes(8).toString('hex')
  const invite = {
    code,
    createdBy,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  }
  await collection().updateOne(
    { _id: toObjectId(groupId) },
    { $push: { inviteCodes: invite }, $set: { updatedAt: new Date() } },
  )
  return invite
}

const findByInviteCode = (code) => collection().findOne({ 'inviteCodes.code': code })

const addMember = async (groupId, userId) =>
  collection().updateOne(
    { _id: toObjectId(groupId) },
    { $addToSet: { memberIds: userId }, $set: { updatedAt: new Date() } },
  )

const acceptEmailInvitation = async (groupId, userId) => {
  await addMember(groupId, userId)
  return findById(groupId)
}

module.exports = {
  listForUser,
  findById,
  isMember,
  createGroup,
  updateGroup,
  deleteGroup,
  addInviteCode,
  findByInviteCode,
  addMember,
  acceptEmailInvitation,
}
