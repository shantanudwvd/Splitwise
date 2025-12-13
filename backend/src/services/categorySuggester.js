const OpenAI = require('openai')
const logger = require('../config/logger')

const CATEGORIES = [
  'Food & Drinks',
  'Groceries',
  'Rent',
  'Utilities',
  'Travel',
  'Transport',
  'Shopping',
  'Entertainment',
  'Health',
  'Education',
  'Other',
]

// Map frontend category format (lowercase with underscores) to backend format
const CATEGORY_MAP = {
  'food': 'Food & Drinks',
  'transport': 'Transport',
  'entertainment': 'Entertainment',
  'utilities': 'Utilities',
  'shopping': 'Shopping',
  'travel': 'Travel',
  'health': 'Health',
  'rent': 'Rent',
  'other': 'Other',
}

const normalizeCategory = (category) => {
  if (!category) return 'Other'
  const lower = category.toLowerCase().replace(/\s+/g, '_').replace(/&/g, '')
  return CATEGORY_MAP[lower] || category
}

const toFrontendCategory = (category) => {
  if (!category) return 'other'
  return category.toLowerCase().replace(/\s+/g, '_').replace(/&/g, '')
}

const keywordMap = [
  { category: 'Food & Drinks', keywords: ['restaurant', 'dinner', 'lunch', 'cafe', 'coffee', 'food', 'bar'] },
  { category: 'Groceries', keywords: ['grocery', 'supermarket', 'mart', 'groceries', 'market'] },
  { category: 'Rent', keywords: ['rent', 'lease'] },
  { category: 'Utilities', keywords: ['electric', 'water', 'gas', 'internet', 'utility', 'bill'] },
  { category: 'Travel', keywords: ['hotel', 'airbnb', 'flight', 'airline', 'stay', 'resort'] },
  { category: 'Transport', keywords: ['uber', 'lyft', 'taxi', 'cab', 'bus', 'train', 'fuel', 'gas station'] },
  { category: 'Shopping', keywords: ['mall', 'shopping', 'store', 'clothes', 'electronics', 'amazon'] },
  { category: 'Entertainment', keywords: ['movie', 'cinema', 'concert', 'show', 'tickets'] },
  { category: 'Health', keywords: ['pharmacy', 'clinic', 'doctor', 'hospital', 'medicine'] },
  { category: 'Education', keywords: ['tuition', 'course', 'class', 'school', 'college', 'university', 'udemy'] },
]

const client =
  process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== ''
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null

const heuristicSuggest = ({ merchantName, description }) => {
  const haystack = `${merchantName || ''} ${description || ''}`.toLowerCase()
  let best = { category: 'Other', confidence: 0.2 }
  keywordMap.forEach((entry) => {
    if (entry.keywords.some((kw) => haystack.includes(kw))) {
      best = { category: entry.category, confidence: 0.7 }
    }
  })
  return best
}

const llmSuggest = async ({ merchantName, description, amount, groupName }) => {
  if (!client) return null
  try {
    const prompt = `
You are a strict classifier that assigns a single expense category from this list:
${CATEGORIES.join(', ')}.
Return only JSON with keys: category (string), confidence (0 to 1).
If unsure, return category: "Other" with low confidence.
Context:
- Merchant: ${merchantName || 'Unknown'}
- Description: ${description || 'N/A'}
- Amount: ${amount || 'N/A'}
- Group: ${groupName || 'N/A'}
`
    const response = await client.responses.create({
      model: 'gpt-4o-mini',
      input: [
        { role: 'system', content: 'Classify expenses into provided categories only.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
    })
    const text = response.output_text
    const parsed = JSON.parse(text)
    const category = CATEGORIES.includes(parsed.category) ? parsed.category : 'Other'
    const confidence =
      typeof parsed.confidence === 'number' && parsed.confidence >= 0 && parsed.confidence <= 1
        ? parsed.confidence
        : 0.4
    return { category, confidence }
  } catch (error) {
    logger.warn('Category LLM suggestion failed, falling back to heuristics', { error })
    return null
  }
}

const suggestCategory = async (input) => {
  const heuristic = heuristicSuggest(input)
  const llm = await llmSuggest(input)
  if (llm) {
    return {
      category: llm.category,
      confidence: Math.max(llm.confidence, heuristic.confidence),
    }
  }
  return heuristic
}

module.exports = {
  CATEGORIES,
  suggestCategory,
  normalizeCategory,
  toFrontendCategory,
}
