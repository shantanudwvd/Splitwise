const OpenAI = require('openai')
const logger = require('../config/logger')

const defaultCurrency = 'USD'

const systemPrompt = `
You convert a natural language expense description into strict JSON.
Fields:
- payer_name (string)
- amount (number)
- currency (3-letter code)
- participants (array of names)
- split_type ("equal" | "percentage" | "shares" | "custom_items")
- splits (array for non-equal splits: [{ user_name, amount or percent or shares }])
- description (string)
- group_name (string|null)
- category (string)
Rules:
- Assume payer is the speaker if they say I/me/my.
- Do not invent people not mentioned.
- Currency: prefer symbol in text; else default to USD.
- Respond with ONLY JSON, no extra text.
`

const client =
  process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== ''
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null

const callLLM = async (inputText, currentUser) => {
  if (!client) throw new Error('OPENAI_API_KEY is not set on the server.')
  const userName = currentUser?.name || 'me'
  logger.info('Calling LLM to parse expense', { userName })
  const completion = await client.responses.create({
    model: 'gpt-4o-mini',
    input: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Current user: ${userName}. Parse this expense: "${inputText}"`,
      },
    ],
    response_format: { type: 'json_object' },
  })
  return completion.output_text
}

const parseLLMJson = (text) => {
  try {
    return JSON.parse(text)
  } catch (error) {
    logger.error('Failed to parse LLM JSON', { error })
    return null
  }
}

const normalize = (raw, currentUser) => {
  if (!raw) return null
  const amount = Number(raw.amount)
  if (!Number.isFinite(amount) || amount <= 0) return null
  const payerName = (raw.payer_name || '').toString().trim() || currentUser?.name || 'me'
  const participants =
    Array.isArray(raw.participants) && raw.participants.length
      ? raw.participants.map((p) => p.toString().trim()).filter(Boolean)
      : []

  return {
    raw,
    description: (raw.description || '').toString().trim() || raw.category || 'Expense',
    amount,
    currency: (raw.currency || defaultCurrency).toUpperCase(),
    payerName,
    payerId: null, // resolved later
    participants,
    splitType: raw.split_type || 'equal',
    splits: Array.isArray(raw.splits) ? raw.splits : [],
    category: raw.category || 'General',
    groupId: raw.group_name || null,
  }
}

const parseNaturalExpense = async (inputText, currentUser) => {
  const llmResponse = await callLLM(inputText, currentUser)
  const parsed = parseLLMJson(llmResponse)
  return normalize(parsed, currentUser)
}

module.exports = { parseNaturalExpense }
