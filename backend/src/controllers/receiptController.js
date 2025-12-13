const fs = require('fs')
const path = require('path')
const logger = require('../config/logger')
const { parseReceipt } = require('../services/receiptParser')
const { suggestCategory } = require('../services/categorySuggester')
const { OpenAI } = require('openai')

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Handle file upload (existing)
const parse = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, errorMessage: 'No receipt file uploaded.' })
  }
  const tempPath = req.file.path
  try {
    const receipt = await parseReceipt(tempPath)
    if (!receipt) {
      return res.status(400).json({ success: false, errorMessage: 'Could not parse receipt.' })
    }
    res.json({ success: true, receipt })
  } catch (error) {
    logger.error('Receipt parse error', { error })
    res.status(500).json({ success: false, errorMessage: 'Failed to parse receipt.' })
  } finally {
    fs.unlink(tempPath, () => {})
  }
}

// Handle base64 image (new for frontend)
const scanReceipt = async (req, res) => {
  const { image } = req.body
  
  if (!image) {
    return res.status(400).json({ success: false, errorMessage: 'Image is required.' })
  }

  try {
    // Convert base64 to buffer
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '')
    const buffer = Buffer.from(base64Data, 'base64')
    
    // Save temporarily
    const tempPath = path.join('tmp', `receipt-${Date.now()}.jpg`)
    fs.writeFileSync(tempPath, buffer)
    
    try {
      // Parse receipt
      const receipt = await parseReceipt(tempPath)
      
      if (!receipt) {
        return res.status(400).json({ success: false, errorMessage: 'Could not parse receipt.' })
      }

      // Extract main details for frontend
      const mainItem = receipt.items && receipt.items.length > 0 ? receipt.items[0] : null
      const description = mainItem?.name || receipt.merchant_name || 'Receipt item'
      const amount = receipt.total || receipt.subtotal || 0
      
      // Suggest category
      const categorySuggestion = await suggestCategory({
        merchantName: receipt.merchant_name,
        description,
        amount,
      })

      // Format response for frontend
      const response = {
        success: true,
        data: {
          description,
          amount,
          category: categorySuggestion.category.toLowerCase().replace(/\s+/g, '_').replace(/&/g, ''),
          merchant: receipt.merchant_name,
          date: receipt.date || new Date().toISOString().split('T')[0],
          items: receipt.items || [],
          receipt: receipt,
        },
      }

      res.json(response)
    } finally {
      // Clean up temp file
      fs.unlink(tempPath, () => {})
    }
  } catch (error) {
    logger.error('Scan receipt error', { error })
    res.status(500).json({ success: false, errorMessage: 'Failed to scan receipt.' })
  }
}

module.exports = { parse, scanReceipt }
