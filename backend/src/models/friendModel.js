const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('friends')

const listForUser = (userId) => {
  return collection().find({ userId }).sort({ name: 1 }).toArray()
}

const findById = (id, userId) => {
  return collection().findOne({ _id: new ObjectId(id), userId })
}

const findByEmail = (email, userId) => {
  return collection().findOne({ email: email.toLowerCase(), userId })
}

const createFriend = async (payload) => {
  const doc = {
    userId: payload.userId,
    name: payload.name.trim(),
    email: payload.email.toLowerCase().trim(),
    avatar: payload.avatar || null,
    balance: Number(payload.balance) || 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  const result = await collection().insertOne(doc)
  return {
    id: result.insertedId.toString(),
    name: doc.name,
    email: doc.email,
    avatar: doc.avatar,
    balance: doc.balance,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  }
}

const updateFriend = async (id, userId, updates) => {
  const updateDoc = {
    ...updates,
    updatedAt: new Date(),
  }
  if (updates.name) updateDoc.name = updates.name.trim()
  if (updates.email) updateDoc.email = updates.email.toLowerCase().trim()
  if (typeof updates.balance === 'number') updateDoc.balance = Number(updates.balance)

  await collection().updateOne(
    { _id: new ObjectId(id), userId },
    { $set: updateDoc }
  )
  return findById(id, userId)
}

const updateBalance = async (id, userId, amount) => {
  const friend = await findById(id, userId)
  if (!friend) return null
  
  const newBalance = (friend.balance || 0) + Number(amount)
  return updateFriend(id, userId, { balance: newBalance })
}

const deleteFriend = (id, userId) => {
  return collection().deleteOne({
    _id: new ObjectId(id),
    userId,
  })
}

module.exports = {
  listForUser,
  findById,
  findByEmail,
  createFriend,
  updateFriend,
  updateBalance,
  deleteFriend,
}

