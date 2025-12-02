const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('expenses')

const listForUser = (userId) =>
  collection().find({ userId }).sort({ createdAt: 1 }).toArray()

const listByGroup = (userId, groupId, monthsBack = 6) => {
  const since = new Date()
  since.setMonth(since.getMonth() - monthsBack)
  const match = {
    userId,
    createdAt: { $gte: since },
    ...(groupId ? { groupId } : { groupId: { $in: [null, undefined] } }),
  }
  return collection().find(match).sort({ createdAt: -1 }).toArray()
}

const createExpense = async (payload) => {
  const doc = {
    description: payload.description,
    amount: Number(payload.amount),
    payerId: payload.payerId,
    participants: payload.participants,
    userId: payload.userId,
    currency: payload.currency || 'USD',
    splitType: payload.splitType || 'equal',
    splits: payload.splits || [],
    category: payload.category || 'Other',
    categoryConfidence:
      typeof payload.categoryConfidence === 'number' ? payload.categoryConfidence : null,
    groupId: payload.groupId || null,
    createdAt: payload.createdAt ? new Date(payload.createdAt) : new Date(),
    updatedAt: new Date(),
  }
  const result = await collection().insertOne(doc)
  return {
    id: result.insertedId.toString(),
    description: doc.description,
    amount: doc.amount,
    payerId: doc.payerId,
    participants: doc.participants,
    currency: doc.currency,
    splitType: doc.splitType,
    splits: doc.splits,
    category: doc.category,
    categoryConfidence: doc.categoryConfidence,
    groupId: doc.groupId,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  }
}

const deleteExpense = (userId, id) =>
  collection().deleteOne({ _id: new ObjectId(id), userId })

const removeParticipantFromExpenses = (userId, participantId) =>
  collection().updateMany({ userId }, { $pull: { participants: participantId } })

const resetForUser = (userId) =>
  Promise.all([
    collection().deleteMany({ userId }),
    getDb().collection('participants').deleteMany({ userId }),
  ])

module.exports = {
  listForUser,
  listByGroup,
  createExpense,
  deleteExpense,
  removeParticipantFromExpenses,
  resetForUser,
}
