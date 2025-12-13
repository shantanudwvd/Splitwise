const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('activities')

const listForUser = (userId, filters = {}) => {
  const query = { userId }
  
  if (filters.type && filters.type !== 'all') {
    query.type = filters.type
  }
  
  if (filters.startDate) {
    query.date = { ...query.date, $gte: new Date(filters.startDate) }
  }
  
  if (filters.endDate) {
    query.date = { ...query.date, $lte: new Date(filters.endDate) }
  }

  return collection()
    .find(query)
    .sort({ date: -1 })
    .limit(filters.limit || 100)
    .toArray()
}

const createActivity = async (payload) => {
  const doc = {
    userId: payload.userId,
    type: payload.type,
    description: payload.description,
    amount: payload.amount ? Number(payload.amount) : null,
    date: payload.date ? new Date(payload.date) : new Date(),
    relatedId: payload.relatedId || null,
    relatedType: payload.relatedType || null,
    createdAt: new Date(),
  }
  const result = await collection().insertOne(doc)
  return {
    id: result.insertedId.toString(),
    type: doc.type,
    description: doc.description,
    amount: doc.amount,
    date: doc.date.toISOString().split('T')[0],
    userId: doc.userId,
    relatedId: doc.relatedId,
    relatedType: doc.relatedType,
    createdAt: doc.createdAt.toISOString(),
  }
}

const deleteActivity = (id, userId) => {
  return collection().deleteOne({
    _id: new ObjectId(id),
    userId,
  })
}

module.exports = {
  listForUser,
  createActivity,
  deleteActivity,
}

