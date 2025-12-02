const { ObjectId } = require('mongodb')
const { getDb } = require('../config/database')

const collection = () => getDb().collection('expenses')

const listForUserOrGroups = (userId, groupIds = [], includePersonal = true) => {
  const or = []
  if (includePersonal) {
    or.push({ userId, groupId: { $in: [null, undefined] } })
  }
  if (groupIds.length) {
    or.push({ groupId: { $in: groupIds } })
  }
  const match = or.length ? { $or: or } : { userId }
  return collection().find(match).sort({ createdAt: 1 }).toArray()
}

const listByGroup = (userId, groupId, monthsBack = 6, memberGroupIds = []) => {
  const since = new Date()
  since.setMonth(since.getMonth() - monthsBack)
  let match
  if (groupId) {
    if (!memberGroupIds.includes(groupId)) return []
    match = { groupId, createdAt: { $gte: since } }
  } else {
    match = {
      userId,
      createdAt: { $gte: since },
      groupId: { $in: [null, undefined] },
    }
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

const deleteExpense = (userId, id, groupIds = []) => {
  // Allow deleting both personal expenses and group expenses the user is a member of.
  // - Personal: match by userId with no groupId
  // - Group:   match by groupId in the caller's groups
  const or = [{ userId, groupId: { $in: [null, undefined] } }]
  if (groupIds.length) {
    or.push({ groupId: { $in: groupIds } })
  }

  return collection().deleteOne({
    _id: new ObjectId(id),
    $or: or,
  })
}

const removeParticipantFromExpenses = (userId, participantId, groupIds = []) => {
  // When called with groupIds, this should only touch expenses in those groups.
  // Without groupIds, it should only affect the caller's personal (non-group) expenses.
  const filter = groupIds.length
    ? { groupId: { $in: groupIds } }
    : { userId, groupId: { $in: [null, undefined] } }

  return collection().updateMany(filter, { $pull: { participants: participantId } })
}

const resetForUser = (userId) =>
  Promise.all([
    collection().deleteMany({ userId }),
    getDb().collection('participants').deleteMany({ userId }),
  ])

module.exports = {
  listForUserOrGroups,
  listByGroup,
  createExpense,
  deleteExpense,
  removeParticipantFromExpenses,
  resetForUser,
}
