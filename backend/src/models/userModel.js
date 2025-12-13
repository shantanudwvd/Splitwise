const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('users')

const findByEmailLower = (emailLower) => collection().findOne({ emailLower })

const findById = (id) => collection().findOne({ _id: new ObjectId(id) })

const createUser = async ({ name, email, emailLower, passwordHash }) => {
  const doc = {
    name,
    email,
    emailLower,
    passwordHash,
    createdAt: new Date(),
  }
  const result = await collection().insertOne(doc)
  return { id: result.insertedId.toString(), name: doc.name, email: doc.email }
}

const getPreferences = async (userId) => {
  const doc = await collection().findOne({ _id: new ObjectId(userId) }, { projection: { preferences: 1 } })
  return doc?.preferences || null
}

const updatePreferences = async (userId, preferences) =>
  collection().updateOne(
    { _id: new ObjectId(userId) },
    { $set: { preferences, updatedAt: new Date() } },
  )

const getProfile = async (userId) => {
  const doc = await findById(userId)
  if (!doc) return null
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone ?? null,
    avatarUrl: doc.avatarUrl ?? null,
  }
}

const updateProfile = async (userId, updates) => {
  const allowed = {}
  if ('phone' in updates) allowed.phone = updates.phone
  if ('avatarUrl' in updates) allowed.avatarUrl = updates.avatarUrl
  if (Object.keys(allowed).length === 0) return getProfile(userId)
  await collection().updateOne(
    { _id: new ObjectId(userId) },
    { $set: { ...allowed, updatedAt: new Date() } },
  )
  return getProfile(userId)
}

module.exports = {
  findByEmailLower,
  findById,
  createUser,
  getPreferences,
  updatePreferences,
  getProfile,
  updateProfile,
}
