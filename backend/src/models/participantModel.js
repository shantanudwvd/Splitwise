const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('participants')

const listForUser = (userId) =>
  collection()
    .find({ userId, groupId: { $in: [null, undefined] } })
    .sort({ createdAt: 1 })
    .toArray()

const listForGroup = (groupId) =>
  collection().find({ groupId }).sort({ createdAt: 1 }).toArray()

const findDuplicate = (userId, nameLower, groupId = null) => {
  if (groupId) return collection().findOne({ groupId, nameLower })
  return collection().findOne({ userId, nameLower, groupId: { $in: [null, undefined] } })
}

const createParticipant = async (userId, name, groupId = null) => {
  const doc = {
    name,
    nameLower: name.toLowerCase(),
    userId,
    groupId: groupId || null,
    createdAt: new Date(),
  }
  const result = await collection().insertOne(doc)
  return { id: result.insertedId.toString(), name: doc.name }
}

const deleteParticipant = (userId, id, groupIds = []) => {
  // When groupIds are provided, delete only within those groups.
  // Otherwise, delete only the caller's personal (non-group) participant.
  const filter = groupIds.length
    ? { _id: new ObjectId(id), groupId: { $in: groupIds } }
    : { _id: new ObjectId(id), userId, groupId: { $in: [null, undefined] } }

  return collection().deleteOne(filter)
}

module.exports = {
  listForUser,
  listForGroup,
  findDuplicate,
  createParticipant,
  deleteParticipant,
}
