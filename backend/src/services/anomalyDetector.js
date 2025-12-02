const { getDb } = require('../config/database')
const logger = require('../config/logger')

const defaultDaysBack = 30
const DUPLICATE_WINDOW_MS = 2 * 60 * 60 * 1000 // 2 hours

const detectSuspiciousExpenses = async ({
  userId,
  groupId,
  daysBack = defaultDaysBack,
  memberGroupIds = [],
}) => {
  const db = getDb()
  const since = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000)
  let match
  if (groupId) {
    if (!memberGroupIds.includes(groupId)) return []
    match = { groupId, createdAt: { $gte: since } }
  } else {
    match = { userId, createdAt: { $gte: since }, groupId: { $in: [null, undefined] } }
  }

  const expenses = await db.collection('expenses').find(match).sort({ createdAt: 1 }).toArray()
  logger.info('Running anomaly detection', { userId, groupId, count: expenses.length })

  const flags = []

  // Stats per category
  const byCategory = new Map()
  expenses.forEach((exp) => {
    const cat = (exp.category || 'Other').toString()
    const arr = byCategory.get(cat) || []
    arr.push(Number(exp.amount) || 0)
    byCategory.set(cat, arr)
  })

  const stats = new Map()
  byCategory.forEach((values, cat) => {
    if (!values.length) return
    const mean = values.reduce((s, v) => s + v, 0) / values.length
    const variance =
      values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / Math.max(values.length, 1)
    const std = Math.sqrt(variance)
    stats.set(cat, { mean, std })
  })

  // Outliers and incomplete
  expenses.forEach((exp) => {
    const amount = Number(exp.amount) || 0
    const cat = (exp.category || 'Other').toString()
    const desc = (exp.description || '').trim()

    const catStats = stats.get(cat)
    if (catStats) {
      const threshold = catStats.mean + 2.5 * (catStats.std || 0)
      if (catStats.std > 0 && amount > threshold) {
        flags.push({
          expenseId: exp._id.toString(),
          reason: `Amount ${amount} is high for category ${cat} (mean ${catStats.mean.toFixed(2)})`,
          severity: 'high',
        })
      }
    }

    if (!exp.participants || !exp.participants.length) {
      flags.push({
        expenseId: exp._id.toString(),
        reason: 'Expense has no participants',
        severity: 'medium',
      })
    }

    if (!desc || desc.length < 4) {
      flags.push({
        expenseId: exp._id.toString(),
        reason: 'Description is very short or missing',
        severity: 'low',
      })
    }
  })

  // Duplicate detector: same payer + amount within window
  const byPayerAmount = new Map()
  expenses.forEach((exp) => {
    const key = `${exp.payerId}|${Number(exp.amount) || 0}`
    const arr = byPayerAmount.get(key) || []
    arr.push(exp)
    byPayerAmount.set(key, arr)
  })

  byPayerAmount.forEach((arr) => {
    if (arr.length < 2) return
    arr.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    for (let i = 0; i < arr.length - 1; i += 1) {
      const a = arr[i]
      const b = arr[i + 1]
      const delta = Math.abs(new Date(b.createdAt) - new Date(a.createdAt))
      if (delta <= DUPLICATE_WINDOW_MS) {
        flags.push({
          expenseId: b._id.toString(),
          reason: 'Possible duplicate (same payer & amount close in time)',
          severity: 'medium',
        })
      }
    }
  })

  return flags
}

module.exports = { detectSuspiciousExpenses }
