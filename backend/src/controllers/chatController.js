const { OpenAI } = require('openai')
const logger = require('../config/logger')
const expenseModel = require('../models/expenseModel')
const friendModel = require('../models/friendModel')
const groupModel = require('../models/groupModel')
const budgetModel = require('../models/budgetModel')

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const chat = async (req, res) => {
  const { message, context } = req.body
  
  if (!message || !message.trim()) {
    return res.status(400).json({ message: 'Message is required.' })
  }

  try {
    // Build context from user's data
    let expenseContext = {}
    try {
      if (context) {
        expenseContext = JSON.parse(context)
      }
    } catch (e) {
      // Use default context
    }

    // If no context provided, fetch user's data
    if (!expenseContext.totalExpenses) {
      const expenses = await expenseModel.listForUserOrGroups(req.user.id, [], true)
      const friends = await friendModel.listForUser(req.user.id)
      const groups = await groupModel.listForUser(req.user.id)
      const budgets = await budgetModel.listForUser(req.user.id)

      expenseContext = {
        totalExpenses: expenses.length,
        totalAmount: expenses.reduce((acc, e) => acc + (e.amount || 0), 0),
        byCategory: {},
        recentExpenses: expenses.slice(0, 5).map((e) => ({
          description: e.description,
          amount: e.amount,
          category: e.category,
          date: e.createdAt,
        })),
        friendBalances: friends.map((f) => ({
          name: f.name,
          balance: f.balance || 0,
        })),
        groups: groups.map((g) => ({
          name: g.name,
          members: g.memberIds?.length || 0,
        })),
        budgets: budgets.map((b) => ({
          category: b.category,
          limit: b.limit,
          period: b.period,
        })),
      }
    }

    const systemPrompt = `You are a helpful AI financial assistant for an expense tracking app similar to Splitwise. 
You help users understand their spending patterns, answer questions about expenses, provide saving tips, and analyze their financial data.

User's current financial context:
- Total expenses: ${expenseContext.totalExpenses || 0}
- Total amount spent: $${expenseContext.totalAmount || 0}
- Friends with balances: ${expenseContext.friendBalances?.length || 0}
- Groups: ${expenseContext.groups?.length || 0}
- Budgets: ${expenseContext.budgets?.length || 0}

Be concise, helpful, and friendly. Provide actionable advice when asked about saving money or spending patterns.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message },
      ],
      temperature: 0.7,
      max_tokens: 500,
    })

    const response = completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response.'

    res.json({
      message: response,
      success: true,
    })
  } catch (error) {
    logger.error('Chat error', { error, userId: req.user.id })
    res.status(500).json({ 
      message: 'Failed to process chat message.',
      success: false,
    })
  }
}

module.exports = { chat }

