const { MongoClient } = require('mongodb')
const env = require('./env')
const logger = require('./logger')

let client
let db

const connectDb = async () => {
  if (db) return db
  client = new MongoClient(env.mongoUri)
  await client.connect()
  db = client.db(env.mongoDb)

  await Promise.all([
    db.collection('users').createIndex({ emailLower: 1 }, { unique: true }),
    db.collection('participants').createIndex({ userId: 1 }),
    db.collection('participants').createIndex({ userId: 1, nameLower: 1 }, { unique: false }),
    db.collection('expenses').createIndex({ userId: 1 }),
    db.collection('invitations').createIndex({ code: 1 }, { unique: true }),
    db.collection('invitations').createIndex({ email: 1, status: 1 }),
    db.collection('invitations').createIndex({ groupId: 1 }),
  ])

  logger.info(`Connected to MongoDB ${env.mongoUri}/${env.mongoDb}`)
  return db
}

const getDb = () => {
  if (!db) {
    throw new Error('Database not initialized. Call connectDb() first.')
  }
  return db
}

const closeDb = async () => {
  if (client) {
    await client.close()
    client = undefined
    db = undefined
    logger.info('Closed MongoDB connection')
  }
}

module.exports = { connectDb, getDb, closeDb }