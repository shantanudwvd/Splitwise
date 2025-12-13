const logger = require('../config/logger')
const { getGroupInsights } = require('../services/groupInsights')
const groupModel = require('../models/groupModel')
const expenseModel = require('../models/expenseModel')
const friendModel = require('../models/friendModel')
const budgetModel = require('../models/budgetModel')
const { OpenAI } = require('openai')

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const getInsights = async (req, res) => {
  const groupIdParam = req.params.groupId
  const groupId = groupIdParam === 'default' ? null : groupIdParam
  const { startDate, endDate } = req.query
  try {
    const groups = await groupModel.listForUser(req.user.id)
    const memberGroupIds = groups.map((g) => g._id.toString())
    if (groupId && !memberGroupIds.includes(groupId)) {
      return res.status(403).json({ message: 'Not allowed for this group.' })
    }
    const { insights, summary } = await getGroupInsights({
      userId: req.user.id,
      groupId,
      startDate,
      endDate,
      memberGroupIds,
    })
    res.json({ insights, summary })
  } catch (error) {
    logger.error('Group insights error', {
      error,
      groupId: groupIdParam,
      userId: req.user.id,
    })
    res.status(500).json({ message: 'Could not load insights.' })
  }
}

const generateInsights = async (req, res) => {
  try {
    const { expenses, friends, groups } = req.body
    
    // Get user's actual data if not provided
    let expenseData = expenses
    let friendData = friends
    let groupData = groups
    
    if (!expenseData) {
      const userExpenses = await expenseModel.listForUserOrGroups(req.user.id, [], true)
      expenseData = userExpenses.map((e) => ({
        description: e.description,
        amount: e.amount,
        category: e.category,
        date: e.date || e.createdAt,
      }))
    }
    
    if (!friendData) {
      const userFriends = await friendModel.listForUser(req.user.id)
      friendData = userFriends.map((f) => ({
        name: f.name,
        balance: f.balance || 0,
      }))
    }
    
    if (!groupData) {
      const userGroups = await groupModel.listForUser(req.user.id)
      groupData = userGroups.map((g) => ({
        name: g.name,
        members: g.memberIds?.length || 0,
      }))
    }

    const totalSpent = expenseData.reduce((sum, e) => sum + (e.amount || 0), 0)
    const categorySpending = {}
    expenseData.forEach((e) => {
      const cat = e.category || 'other'
      categorySpending[cat] = (categorySpending[cat] || 0) + (e.amount || 0)
    })

    const prompt = `Analyze this expense data and generate 3-5 personalized insights:

Total Expenses: ${expenseData.length}
Total Amount: $${totalSpent.toFixed(2)}
Category Breakdown: ${JSON.stringify(categorySpending)}
Friends with Balances: ${friendData.length}
Groups: ${groupData.length}

Generate insights in JSON format with this structure:
{
  "insights": [
    {
      "id": "unique-id",
      "type": "spending_trend" | "saving_tip" | "unusual_expense" | "budget_alert",
      "title": "Short title",
      "description": "Detailed description",
      "priority": "low" | "medium" | "high",
      "category": "category-name" (optional),
      "amount": number (optional),
      "date": "YYYY-MM-DD"
    }
  ]
}

Focus on actionable insights and patterns.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a financial advisor AI. Generate personalized spending insights in JSON format only.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    })

    const responseText = completion.choices[0]?.message?.content || '{"insights":[]}'
    const parsed = JSON.parse(responseText)
    
    // Ensure insights have required fields
    const insights = (parsed.insights || []).map((insight, index) => ({
      id: insight.id || `insight-${Date.now()}-${index}`,
      type: insight.type || 'spending_trend',
      title: insight.title || 'Insight',
      description: insight.description || '',
      priority: insight.priority || 'medium',
      category: insight.category || null,
      amount: insight.amount || null,
      date: insight.date || new Date().toISOString().split('T')[0],
    }))

    res.json({
      success: true,
      data: {
        insights,
      },
    })
  } catch (error) {
    logger.error('Generate insights error', { error, userId: req.user.id })
    res.status(500).json({ 
      success: false,
      message: 'Failed to generate insights.' 
    })
  }
}

module.exports = { getInsights, generateInsights }
