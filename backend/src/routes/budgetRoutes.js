const express = require('express')
const auth = require('../middleware/auth')
const controller = require('../controllers/budgetController')

const router = express.Router()

router.use(auth)
router.get('/', controller.listBudgets)
router.post('/', controller.createBudget)
router.put('/:id', controller.updateBudget)
router.delete('/:id', controller.deleteBudget)
router.get('/:id/progress', controller.getBudgetProgress)

module.exports = router

