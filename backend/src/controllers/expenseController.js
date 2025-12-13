const expensesModel = require('../models/expenseModel')
const participantsModel = require('../models/participantModel')
const groupModel = require('../models/groupModel')
const activityModel = require('../models/activityModel')
const friendModel = require('../models/friendModel')
const { parseNaturalExpense } = require('../services/naturalLanguageExpenseParser')
const { suggestCategory, normalizeCategory, toFrontendCategory } = require('../services/categorySuggester')
const logger = require('../config/logger')

const listExpenses = async (req, res) => {
  const groupIdParam = req.query.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  try {
    const groups = await groupModel.listForUser(req.user.id)
    const groupIds = groups.map((g) => g._id.toString())
    if (groupId && !groupIds.includes(groupId)) {
      return res.status(403).json({ message: 'Not allowed for this group.' })
    }
    const rows = groupId
      ? await expensesModel.listForUserOrGroups(req.user.id, [groupId], false)
      : await expensesModel.listForUserOrGroups(req.user.id, [], true)
    logger.info('List expenses', { userId: req.user.id, count: rows.length })
    const expenses = rows.map((row) => ({
      id: row._id.toString(),
      description: row.description,
      amount: Number(row.amount),
      paidBy: row.paidBy || row.payerId,
      payerId: row.paidBy || row.payerId, // Backward compatibility
      splitWith: row.splitWith || row.participants || [],
      participants: row.splitWith || row.participants || [], // Backward compatibility
      currency: row.currency || 'USD',
      splitType: row.splitType || 'equal',
      splits: row.splits || [],
      category: toFrontendCategory(row.category) || 'other',
      categoryConfidence:
        typeof row.categoryConfidence === 'number' ? row.categoryConfidence : null,
      groupId: row.groupId || null,
      aiCategorized: row.aiCategorized || false,
      merchant: row.merchant || null,
      tags: row.tags || [],
      date: row.date ? (row.date.toISOString ? row.date.toISOString().split('T')[0] : row.date) : (row.createdAt?.toISOString?.() ? row.createdAt.toISOString().split('T')[0] : row.createdAt),
      createdAt: row.createdAt?.toISOString?.() || row.createdAt,
      updatedAt: row.updatedAt?.toISOString?.() || row.updatedAt,
    }))
    res.json({ expenses })
  } catch (error) {
    logger.error('List expenses error', { error })
    res.status(500).json({ message: 'Could not load expenses.' })
  }
}

const createExpense = async (req, res) => {
  const {
    description,
    amount,
    paidBy,
    payerId,
    splitWith,
    participants,
    date,
    createdAt,
    currency,
    splitType,
    splits,
    category,
    groupId,
    aiCategorized,
    merchant,
    tags,
  } = req.body
  
  // Support both old and new format
  const finalPaidBy = paidBy || payerId
  const finalSplitWith = splitWith || participants || []
  const finalDate = date || createdAt
  
  if (!description || !amount || !finalPaidBy || !Array.isArray(finalSplitWith)) {
    return res
      .status(400)
      .json({ message: 'Description, amount, paidBy, and splitWith required.' })
  }
  const cleanAmount = Number(amount)
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
    return res.status(400).json({ message: 'Amount must be a positive number.' })
  }
  try {
    const normalizedGroupId = groupId === 'default' ? null : groupId
    if (normalizedGroupId) {
      const allowed = await groupModel.isMember(normalizedGroupId, req.user.id)
      if (!allowed) return res.status(403).json({ message: 'Not allowed for this group.' })
    }
    let finalCategory = (category || '').trim()
    let categoryConfidence = null
    if (!finalCategory) {
      const suggestion = await suggestCategory({
        description,
        amount: cleanAmount,
        groupName: groupId,
      })
      finalCategory = toFrontendCategory(suggestion.category)
      categoryConfidence = suggestion.confidence
    } else {
      // Normalize category to backend format, then convert back to frontend format
      finalCategory = toFrontendCategory(normalizeCategory(finalCategory))
      categoryConfidence = 1
    }

    const expense = await expensesModel.createExpense({
      description: description.trim(),
      amount: cleanAmount,
      paidBy: finalPaidBy,
      payerId: finalPaidBy, // Backward compatibility
      splitWith: finalSplitWith,
      participants: finalSplitWith, // Backward compatibility
      userId: req.user.id,
      date: finalDate,
      createdAt: finalDate, // Backward compatibility
      currency,
      splitType,
      splits,
      category: finalCategory,
      categoryConfidence,
      groupId: normalizedGroupId,
      aiCategorized: aiCategorized || false,
      merchant: merchant || null,
      tags: tags || [],
    })
    
    // Create activity
    try {
      await activityModel.createActivity({
        userId: req.user.id,
        type: 'expense_added',
        description: `You added "${expense.description}"`,
        amount: expense.amount,
        date: expense.date || expense.createdAt,
        relatedId: expense.id,
        relatedType: 'expense',
      })
    } catch (activityError) {
      logger.warn('Failed to create activity', { error: activityError })
    }
    
    // Update friend balances if applicable
    // Note: Friend balances are managed client-side in this implementation
    // This is a placeholder for future server-side balance tracking
    
    res.status(201).json({ expense })
  } catch (error) {
    logger.error('Create expense error', { error })
    res.status(500).json({ message: 'Could not save expense.' })
  }
}

const deleteExpense = async (req, res) => {
  const { id } = req.params
  try {
    const groups = await groupModel.listForUser(req.user.id)
    const groupIds = groups.map((g) => g._id.toString())
    await expensesModel.deleteExpense(req.user.id, id, groupIds)
    logger.info('Delete expense', { userId: req.user.id, expenseId: id })
    res.json({ ok: true })
  } catch (error) {
    logger.error('Delete expense error', { error })
    res.status(500).json({ message: 'Could not delete expense.' })
  }
}

const parseNatural = async (req, res) => {
  const { input, groupId } = req.body
  const normalizedGroupId = groupId === 'default' ? null : groupId
  if (!input || !input.trim()) {
    return res.status(400).json({ success: false, errorMessage: 'Input is required.' })
  }
  try {
    if (normalizedGroupId) {
      const allowed = await groupModel.isMember(normalizedGroupId, req.user.id)
      if (!allowed) return res.status(403).json({ success: false, errorMessage: 'Not allowed for this group.' })
    }
    const parsed = await parseNaturalExpense(input, req.user)
    if (!parsed) {
      return res
        .status(400)
        .json({ success: false, errorMessage: 'Could not parse that description.' })
    }

    const participantDocs = normalizedGroupId
      ? await participantsModel.listForGroup(normalizedGroupId)
      : await participantsModel.listForUser(req.user.id)
    const nameToId = new Map(
      participantDocs.map((p) => [p.name.toLowerCase(), p._id.toString()]),
    )

    const resolvedParticipants = []
    const unresolvedParticipants = []
    parsed.participants.forEach((name) => {
      const id = nameToId.get(name.toLowerCase())
      if (id) resolvedParticipants.push({ id, name })
      else unresolvedParticipants.push(name)
    })

    let payerId = parsed.payerId
    if (!payerId && parsed.payerName) {
      const id = nameToId.get(parsed.payerName.toLowerCase())
      if (id) payerId = id
    }
    if (!payerId) payerId = req.user.id

    let category = parsed.category || 'Other'
    let categoryConfidence = null
    if (!parsed.category) {
      const suggestion = await suggestCategory({
        description: parsed.description,
        amount: parsed.amount,
        merchantName: parsed.merchantName,
        groupName: parsed.groupName,
      })
      category = suggestion.category
      categoryConfidence = suggestion.confidence
    }

    const normalizedExpense = {
      description: parsed.description,
      amount: parsed.amount,
      currency: parsed.currency || 'USD',
      payerId,
      participantIds: resolvedParticipants.map((p) => p.id),
      splitType: parsed.splitType || 'equal',
      splits: parsed.splits || [],
      category,
      categoryConfidence,
      groupId: normalizedGroupId || parsed.groupId || null,
    }

    return res.json({
      success: true,
      parsedExpense: normalizedExpense,
      resolvedParticipants,
      unresolvedParticipants,
      raw: parsed.raw,
    })
  } catch (error) {
    logger.error('parseNatural error', { error })
    res.status(500).json({ success: false, errorMessage: 'Failed to parse expense.' })
  }
}

const createFromReceipt = async (req, res) => {
  const { items, groupId } = req.body
  const normalizedGroupId = groupId === 'default' ? null : groupId
  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ success: false, errorMessage: 'Items are required.' })
  }
  try {
    if (normalizedGroupId) {
      const allowed = await groupModel.isMember(normalizedGroupId, req.user.id)
      if (!allowed) return res.status(403).json({ success: false, errorMessage: 'Not allowed for this group.' })
    }
    const created = []
    for (const item of items) {
      const amount = Number(item.total_price || item.amount)
      if (!Number.isFinite(amount) || amount <= 0) continue
      const participants = Array.isArray(item.participants) ? item.participants : []
      const suggestion = await suggestCategory({
        merchantName: item.merchantName || item.merchant_name,
        description: item.name,
        amount,
      })
      const category = item.category || suggestion.category
      const categoryConfidence = item.category ? 1 : suggestion.confidence
      const expense = await expensesModel.createExpense({
        description: item.name || 'Receipt item',
        amount,
        payerId: item.payerId || req.user.id,
        participants: participants.length ? participants : [req.user.id],
        userId: req.user.id,
        currency: item.currency || 'USD',
        splitType: 'equal',
        splits: [],
        category,
        categoryConfidence,
        groupId: normalizedGroupId || null,
      })
      created.push(expense)
    }
    logger.info('Create expenses from receipt', { userId: req.user.id, count: created.length })
    res.json({ success: true, expenses: created })
  } catch (error) {
    logger.error('Create from receipt error', { error })
    res.status(500).json({ success: false, errorMessage: 'Failed to create expenses.' })
  }
}

module.exports = {
  listExpenses,
  createExpense,
  deleteExpense,
  parseNatural,
  createFromReceipt,
}
