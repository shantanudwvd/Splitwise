const fs = require('fs')
const path = require('path')
const logger = require('../config/logger')
const { parseReceipt } = require('../services/receiptParser')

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

module.exports = { parse }
