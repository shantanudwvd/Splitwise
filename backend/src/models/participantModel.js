const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('participants')

const listForUser = (userId) =>
  collection().find({ userId }).sort({ createdAt: 1 }).toArray()

const findDuplicate = (userId, nameLower) =>
  collection().findOne({ userId, nameLower })

const createParticipant = async (userId, name) => {
  const doc = {
    name,
    nameLower: name.toLowerCase(),
    userId,
    createdAt: new Date(),
  }
  const result = await collection().insertOne(doc)
  return { id: result.insertedId.toString(), name: doc.name }
}

const deleteParticipant = (userId, id) =>
  collection().deleteOne({ _id: new ObjectId(id), userId })

module.exports = {
  listForUser,
  findDuplicate,
  createParticipant,
  deleteParticipant,
}
