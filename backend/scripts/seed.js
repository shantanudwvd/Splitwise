/**
 * Quick seed script to populate demo data for UI/UX testing.
 * Creates/updates a demo user and inserts friends, groups, expenses, budgets, and activities.
 */
const bcrypt = require('bcryptjs')
const { connectDb, closeDb, getDb } = require('../src/config/database')
const users = require('../src/models/userModel')
const groups = require('../src/models/groupModel')
const friends = require('../src/models/friendModel')
const expenses = require('../src/models/expenseModel')
const budgets = require('../src/models/budgetModel')
const activities = require('../src/models/activityModel')

const DEMO_USER = {
  name: 'Demo User',
  email: 'demo@splitai.app',
  password: 'password123',
}

async function ensureDemoUser() {
  const emailLower = DEMO_USER.email.toLowerCase()
  const existing = await users.findByEmailLower(emailLower)
  if (existing) {
    return existing.id?.toString() || existing._id.toString()
  }
  const passwordHash = await bcrypt.hash(DEMO_USER.password, 10)
  const created = await users.createUser({
    name: DEMO_USER.name,
    email: DEMO_USER.email,
    emailLower,
    passwordHash,
  })
  return created.id
}

async function clearExistingData(userId) {
  const db = getDb()
  await Promise.all([
    db.collection('expenses').deleteMany({ userId }),
    db.collection('participants').deleteMany({ userId }),
    db.collection('friends').deleteMany({ userId }),
    db.collection('budgets').deleteMany({ userId }),
    db.collection('activities').deleteMany({ userId }),
    db.collection('groups').deleteMany({ ownerId: userId }),
  ])
}

async function seed() {
  await connectDb()
  const userId = await ensureDemoUser()
  await clearExistingData(userId)

  // Create sample friends
  const friendDocs = await Promise.all([
    friends.createFriend({ userId, name: 'Alex Johnson', email: 'alex@example.com', balance: 45 }),
    friends.createFriend({ userId, name: 'Priya Patel', email: 'priya@example.com', balance: -22.5 }),
    friends.createFriend({ userId, name: 'Diego Ramirez', email: 'diego@example.com', balance: 0 }),
  ])

  // Create a group and attach members (user only for now)
  const group = await groups.createGroup(userId, 'Weekend Getaway', {
    members: [userId],
    color: '#10B981',
    icon: '🏖️',
  })

  // Create sample expenses
  const expensePayloads = [
    {
      description: 'Dinner at La Piazza',
      amount: 120,
      paidBy: userId,
      splitWith: [friendDocs[0].id, friendDocs[1].id],
      category: 'food',
      date: '2025-02-01',
      groupId: null,
      merchant: 'La Piazza',
    },
    {
      description: 'Airbnb booking',
      amount: 420,
      paidBy: friendDocs[0].id,
      splitWith: [userId, friendDocs[1].id],
      category: 'travel',
      date: '2025-01-28',
      groupId: group.id,
      merchant: 'Airbnb',
    },
    {
      description: 'Groceries for trip',
      amount: 88.5,
      paidBy: userId,
      splitWith: [friendDocs[0].id],
      category: 'groceries',
      date: '2025-01-30',
      groupId: group.id,
      merchant: 'Whole Foods',
    },
  ]

  for (const exp of expensePayloads) {
    const perPerson = exp.amount / (exp.splitWith.length + 1)
    await expenses.createExpense({
      ...exp,
      userId,
      splits: [
        { userId: exp.paidBy, amount: perPerson },
        ...exp.splitWith.map((id) => ({ userId: id, amount: perPerson })),
      ],
    })
  }

  // Create budgets
  await budgets.createBudget({
    userId,
    category: 'food',
    limit: 300,
    period: 'monthly',
    startDate: '2025-02-01',
    alertThreshold: 80,
  })
  await budgets.createBudget({
    userId,
    category: 'travel',
    limit: 500,
    period: 'monthly',
    startDate: '2025-02-01',
    alertThreshold: 75,
  })

  // Create activities
  await activities.createActivity({
    userId,
    type: 'expense',
    description: 'Added dinner expense',
    amount: 120,
    date: '2025-02-01',
  })
  await activities.createActivity({
    userId,
    type: 'expense',
    description: 'Recorded Airbnb booking',
    amount: 420,
    date: '2025-01-28',
  })
  await activities.createActivity({
    userId,
    type: 'budget',
    description: 'Created travel budget',
    amount: 500,
    date: '2025-02-01',
  })

  console.log('Seed complete. Login with:')
  console.log(`  email: ${DEMO_USER.email}`)
  console.log(`  password: ${DEMO_USER.password}`)
}

seed()
  .catch((err) => {
    console.error('Seed failed', err)
    process.exitCode = 1
  })
  .finally(() => closeDb())
