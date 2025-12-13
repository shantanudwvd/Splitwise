const { suggestCategory, toFrontendCategory } = require('../services/categorySuggester')
const logger = require('../config/logger')

const categorizeExpense = async (req, res) => {
  const { description, amount, merchant } = req.body
  
  if (!description || !description.trim()) {
    return res.status(400).json({ 
      success: false, 
      message: 'Description is required.' 
    })
  }

  try {
    const suggestion = await suggestCategory({
      description: description.trim(),
      amount: amount ? Number(amount) : 0,
      merchantName: merchant,
    })

    res.json({
      success: true,
      data: {
        category: toFrontendCategory(suggestion.category),
        confidence: suggestion.confidence,
      },
    })
  } catch (error) {
    logger.error('Categorize expense error', { error })
    res.status(500).json({ 
      success: false, 
      message: 'Failed to categorize expense.' 
    })
  }
}

module.exports = { categorizeExpense }

