const path = require('path')
const fs = require('fs')
const OpenAI = require('openai')
const { createWorker } = require('tesseract.js')
const logger = require('../config/logger')

const client =
  process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== ''
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null

let ocrWorker
const getOcrWorker = async () => {
  if (ocrWorker) return ocrWorker
  ocrWorker = await createWorker({
    logger: (m) => logger.debug('OCR progress', { progress: m.progress }),
  })
  await ocrWorker.loadLanguage('eng')
  await ocrWorker.initialize('eng')
  return ocrWorker
}

const runOcrOnReceipt = async (filePath) => {
  const worker = await getOcrWorker()
  logger.info('Running OCR on receipt', { filePath })
  const { data } = await worker.recognize(filePath)
  const text = data?.text?.trim() ?? ''
  logger.info('OCR completed', { filePath, characters: text.length })
  return text
}

const systemPrompt = `
You are a receipt parser. Convert raw receipt text into strict JSON.
Fields:
- merchant_name (string)
- date (ISO date string or null)
- currency (3-letter code, default USD)
- items: array of { id (string), name, quantity (number), unit_price (number), total_price (number) }
- subtotal (number)
- tax (number)
- tip (number)
- fees (number)
- total (number)
Rules:
- Keep numeric fields as numbers, not strings.
- If a field is unknown, set it to null or 0, but keep the key.
- Respond with ONLY JSON.
`

const callLLM = async (rawText) => {
  if (!client) throw new Error('OPENAI_API_KEY is not set on the server.')
  const completion = await client.responses.create({
    model: 'gpt-4o-mini',
    input: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Parse this receipt text:\n${rawText}` },
    ],
    response_format: { type: 'json_object' },
  })
  return completion.output_text
}

const parseReceiptJson = (text) => {
  try {
    return JSON.parse(text)
  } catch (error) {
    logger.error('Failed to parse receipt JSON', { error })
    return null
  }
}

const normalizeReceipt = (raw) => {
  if (!raw) return null
  const items =
    Array.isArray(raw.items) && raw.items.length
      ? raw.items.map((item, idx) => ({
          id: item.id || `item-${idx + 1}`,
          name: item.name || `Item ${idx + 1}`,
          quantity: Number(item.quantity) || 1,
          unit_price: Number(item.unit_price) || 0,
          total_price: Number(item.total_price) || 0,
        }))
      : []

  return {
    merchant_name: raw.merchant_name || null,
    date: raw.date || null,
    currency: (raw.currency || 'USD').toUpperCase(),
    items,
    subtotal: Number(raw.subtotal) || 0,
    tax: Number(raw.tax) || 0,
    tip: Number(raw.tip) || 0,
    fees: Number(raw.fees) || 0,
    total: Number(raw.total) || 0,
  }
}

const parseReceipt = async (filePath) => {
  const ocrText = await runOcrOnReceipt(filePath)
  if (!ocrText) throw new Error('No OCR text extracted')
  const llmResponse = await callLLM(ocrText)
  const parsed = parseReceiptJson(llmResponse)
  return normalizeReceipt(parsed)
}

module.exports = { parseReceipt }
