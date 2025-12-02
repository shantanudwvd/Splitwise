const expensesModel = require('../models/expenseModel')
const logger = require('../config/logger')

// Threshold of occurrences before proposing a rule.
const MIN_SUPPORT = 3

const normalizeText = (value) =>
  (value || '')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')

const participantKey = (participants = []) => {
  const sorted = [...participants].sort()
  return sorted.join('|')
}

const buildRule = (triggerType, triggerValue, sample) => {
  const name =
    triggerType === 'category'
      ? `${triggerValue} rule`
      : `${triggerValue} split`
  return {
    ruleName: name,
    trigger: {
      type: triggerType,
      value: triggerValue,
    },
    participants: sample.participants,
    splitType: sample.splitType,
    splits: sample.splits,
    supportingExpenseIds: sample.supportingExpenseIds,
  }
}

const bucketExpense = (expense) => {
  const desc = normalizeText(expense.description)
  const cat = normalizeText(expense.category || '')
  const participantsKey = participantKey(expense.participants)
  const splitType = expense.splitType || 'equal'
  const splitsKey = JSON.stringify(expense.splits || [])

  const keys = []
  if (desc) {
    keys.push({
      triggerType: 'description',
      triggerValue: desc,
      bucketKey: `desc:${desc}|people:${participantsKey}|split:${splitType}|splits:${splitsKey}`,
    })
  }
  if (cat) {
    keys.push({
      triggerType: 'category',
      triggerValue: cat,
      bucketKey: `cat:${cat}|people:${participantsKey}|split:${splitType}|splits:${splitsKey}`,
    })
  }
  return keys
}

const suggestSplitRulesForGroup = async (userId, groupId, memberGroupIds = []) => {
  const expenses = await expensesModel.listByGroup(userId, groupId, 6, memberGroupIds)
  logger.info('Analyzing expenses for split rules', { userId, groupId, count: expenses.length })
  const buckets = new Map()

  for (const expense of expenses) {
    const keys = bucketExpense(expense)
    keys.forEach((keyObj) => {
      const bucket = buckets.get(keyObj.bucketKey) || {
        triggerType: keyObj.triggerType,
        triggerValue: keyObj.triggerValue,
        participants: expense.participants || [],
        splitType: expense.splitType || 'equal',
        splits: expense.splits || [],
        supportingExpenseIds: [],
        count: 0,
      }
      bucket.count += 1
      bucket.supportingExpenseIds.push(expense._id.toString())
      buckets.set(keyObj.bucketKey, bucket)
    })
  }

  const rules = []
  const notes = []
  for (const bucket of buckets.values()) {
    if (bucket.count >= MIN_SUPPORT) {
      rules.push(
        buildRule(bucket.triggerType, bucket.triggerValue, {
          participants: bucket.participants,
          splitType: bucket.splitType,
          splits: bucket.splits,
          supportingExpenseIds: bucket.supportingExpenseIds,
        }),
      )
    }
  }

  if (!rules.length) {
    notes.push('No recurring split patterns found yet. Add more expenses to learn patterns.')
  }

  return { rules, notes }
}

module.exports = { suggestSplitRulesForGroup }
