const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const env = require('../config/env')
const users = require('../models/userModel')
const logger = require('../config/logger')

const signToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    env.jwtSecret,
    { expiresIn: '30d' },
  )

const signup = async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' })
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' })
  }

  const emailLower = email.trim().toLowerCase()
  try {
    const existing = await users.findByEmailLower(emailLower)
    if (existing) {
      return res.status(409).json({ message: 'Email already registered.' })
    }
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await users.createUser({
      name: name.trim(),
      email: email.trim(),
      emailLower,
      passwordHash,
    })
    logger.info('User signed up', { userId: user.id, email: user.email })
    const token = signToken(user)
    res.status(201).json({ user, token })
  } catch (error) {
    logger.error('Signup error', { error })
    res.status(500).json({ message: 'Signup failed.' })
  }
}

const login = async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }
  const emailLower = email.trim().toLowerCase()
  try {
    const userDoc = await users.findByEmailLower(emailLower)
    if (!userDoc) return res.status(404).json({ message: 'Account not found.' })
    const ok = await bcrypt.compare(password, userDoc.passwordHash)
    if (!ok) return res.status(401).json({ message: 'Invalid credentials.' })

    const user = { id: userDoc._id.toString(), name: userDoc.name, email: userDoc.email }
    const token = signToken(user)
    logger.info('User login', { userId: user.id, email: user.email })
    res.json({ user, token })
  } catch (error) {
    logger.error('Login error', { error })
    res.status(500).json({ message: 'Login failed.' })
  }
}

const me = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' })
  try {
    const userDoc = await users.findById(req.user.id)
    if (!userDoc) return res.status(401).json({ message: 'User not found.' })
    res.json({ user: { id: userDoc._id.toString(), name: userDoc.name, email: userDoc.email } })
  } catch (error) {
    logger.error('Me error', { error })
    res.status(500).json({ message: 'Failed to load profile.' })
  }
}

module.exports = { signup, login, me }
