const express = require('express')
const auth = require('../middleware/auth')
const controller = require('../controllers/expenseController')

const router = express.Router()

router.use(auth)
router.get('/', controller.listExpenses)
router.post('/', controller.createExpense)
router.post('/from-receipt', controller.createFromReceipt)
router.post('/parse-natural', controller.parseNatural)
router.delete('/:id', controller.deleteExpense)

module.exports = router
