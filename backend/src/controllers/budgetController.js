const budgetModel = require('../models/budgetModel')
const expenseModel = require('../models/expenseModel')
const logger = require('../config/logger')

const listBudgets = async (req, res) => {
  try {
    const budgets = await budgetModel.listForUser(req.user.id)
    res.json({
      budgets: budgets.map((budget) => ({
        id: budget._id.toString(),
        category: budget.category,
        limit: budget.limit,
        period: budget.period,
        startDate: budget.startDate?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        alertThreshold: budget.alertThreshold,
      })),
    })
  } catch (error) {
    logger.error('List budgets error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not load budgets.' })
  }
}

const createBudget = async (req, res) => {
  const { category, limit, period, startDate, alertThreshold } = req.body
  
  if (!category || !limit) {
    return res.status(400).json({ message: 'Category and limit are required.' })
  }
  
  const cleanLimit = Number(limit)
  if (!Number.isFinite(cleanLimit) || cleanLimit <= 0) {
    return res.status(400).json({ message: 'Limit must be a positive number.' })
  }

  try {
    const budget = await budgetModel.createBudget({
      userId: req.user.id,
      category,
      limit: cleanLimit,
      period: period || 'monthly',
      startDate: startDate || new Date().toISOString().split('T')[0],
      alertThreshold: alertThreshold || 80,
    })
    
    res.status(201).json({ budget })
  } catch (error) {
    logger.error('Create budget error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not create budget.' })
  }
}

const updateBudget = async (req, res) => {
  const { id } = req.params
  const updates = req.body
  
  try {
    const budget = await budgetModel.updateBudget(id, req.user.id, updates)
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found.' })
    }
    
    res.json({
      budget: {
        id: budget._id.toString(),
        category: budget.category,
        limit: budget.limit,
        period: budget.period,
        startDate: budget.startDate?.toISOString().split('T')[0],
        alertThreshold: budget.alertThreshold,
      },
    })
  } catch (error) {
    logger.error('Update budget error', { error, userId: req.user.id, budgetId: id })
    res.status(500).json({ message: 'Could not update budget.' })
  }
}

const deleteBudget = async (req, res) => {
  const { id } = req.params
  
  try {
    await budgetModel.deleteBudget(id, req.user.id)
    res.json({ ok: true })
  } catch (error) {
    logger.error('Delete budget error', { error, userId: req.user.id, budgetId: id })
    res.status(500).json({ message: 'Could not delete budget.' })
  }
}

const getBudgetProgress = async (req, res) => {
  const { id } = req.params
  
  try {
    const budget = await budgetModel.findById(id, req.user.id)
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found.' })
    }

    // Calculate spending for this category and period
    const now = new Date()
    let startDate = new Date(budget.startDate || now)
    
    if (budget.period === 'weekly') {
      startDate = new Date(now)
      startDate.setDate(now.getDate() - 7)
    } else if (budget.period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    } else if (budget.period === 'yearly') {
      startDate = new Date(now.getFullYear(), 0, 1)
    }

    const expenses = await expenseModel.listForUserOrGroups(req.user.id, [], true)
    const relevantExpenses = expenses.filter((expense) => {
      const expenseDate = new Date(expense.createdAt)
      return (
        expense.category === budget.category &&
        expenseDate >= startDate &&
        expenseDate <= now
      )
    })

    // Calculate user's share of expenses
    const spent = relevantExpenses.reduce((total, expense) => {
      const userSplit = expense.splits?.find((s) => s.userId === req.user.id)
      return total + (userSplit?.amount || 0)
    }, 0)

    const remaining = Math.max(0, budget.limit - spent)
    const percentUsed = (spent / budget.limit) * 100
    const isOverBudget = spent > budget.limit
    const isNearLimit = percentUsed >= budget.alertThreshold && percentUsed < 100

    res.json({
      progress: {
        budget: {
          id: budget._id.toString(),
          category: budget.category,
          limit: budget.limit,
          period: budget.period,
          startDate: budget.startDate?.toISOString().split('T')[0],
          alertThreshold: budget.alertThreshold,
        },
        spent,
        remaining,
        percentUsed,
        isOverBudget,
        isNearLimit,
      },
    })
  } catch (error) {
    logger.error('Get budget progress error', { error, userId: req.user.id, budgetId: id })
    res.status(500).json({ message: 'Could not calculate budget progress.' })
  }
}

module.exports = {
  listBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  getBudgetProgress,
}

