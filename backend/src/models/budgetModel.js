const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('budgets')

const listForUser = (userId) => {
  return collection().find({ userId }).sort({ createdAt: -1 }).toArray()
}

const findById = (id, userId) => {
  return collection().findOne({ _id: new ObjectId(id), userId })
}

const createBudget = async (payload) => {
  const doc = {
    userId: payload.userId,
    category: payload.category,
    limit: Number(payload.limit),
    period: payload.period || 'monthly',
    startDate: payload.startDate ? new Date(payload.startDate) : new Date(),
    alertThreshold: Number(payload.alertThreshold) || 80,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  const result = await collection().insertOne(doc)
  return {
    id: result.insertedId.toString(),
    userId: doc.userId,
    category: doc.category,
    limit: doc.limit,
    period: doc.period,
    startDate: doc.startDate.toISOString().split('T')[0],
    alertThreshold: doc.alertThreshold,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  }
}

const updateBudget = async (id, userId, updates) => {
  const updateDoc = {
    ...updates,
    updatedAt: new Date(),
  }
  if (updates.limit) updateDoc.limit = Number(updates.limit)
  if (updates.alertThreshold) updateDoc.alertThreshold = Number(updates.alertThreshold)
  if (updates.startDate) updateDoc.startDate = new Date(updates.startDate)

  await collection().updateOne(
    { _id: new ObjectId(id), userId },
    { $set: updateDoc }
  )
  return findById(id, userId)
}

const deleteBudget = (id, userId) => {
  return collection().deleteOne({
    _id: new ObjectId(id),
    userId,
  })
}

module.exports = {
  listForUser,
  findById,
  createBudget,
  updateBudget,
  deleteBudget,
}

