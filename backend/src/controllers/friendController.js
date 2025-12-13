const friendModel = require('../models/friendModel')
const activityModel = require('../models/activityModel')
const logger = require('../config/logger')

const listFriends = async (req, res) => {
  try {
    const friends = await friendModel.listForUser(req.user.id)
    res.json({
      friends: friends.map((friend) => ({
        id: friend._id.toString(),
        name: friend.name,
        email: friend.email,
        avatar: friend.avatar || null,
        balance: friend.balance || 0,
      })),
    })
  } catch (error) {
    logger.error('List friends error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not load friends.' })
  }
}

const createFriend = async (req, res) => {
  const { name, email, avatar } = req.body
  
  if (!name || !name.trim() || !email || !email.trim()) {
    return res.status(400).json({ message: 'Name and email are required.' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ message: 'Invalid email format.' })
  }

  try {
    // Check if friend already exists
    const existing = await friendModel.findByEmail(email, req.user.id)
    if (existing) {
      return res.status(409).json({ message: 'Friend with this email already exists.' })
    }

    const friend = await friendModel.createFriend({
      userId: req.user.id,
      name,
      email,
      avatar,
      balance: 0,
    })
    
    // Create activity
    try {
      await activityModel.createActivity({
        userId: req.user.id,
        type: 'friend_added',
        description: `You added ${friend.name} as a friend`,
        date: new Date().toISOString().split('T')[0],
        relatedId: friend.id,
        relatedType: 'friend',
      })
    } catch (activityError) {
      logger.warn('Failed to create activity', { error: activityError })
    }
    
    res.status(201).json({ friend })
  } catch (error) {
    logger.error('Create friend error', { error, userId: req.user.id })
    res.status(500).json({ message: 'Could not create friend.' })
  }
}

const updateFriend = async (req, res) => {
  const { id } = req.params
  const updates = req.body
  
  try {
    const friend = await friendModel.updateFriend(id, req.user.id, updates)
    if (!friend) {
      return res.status(404).json({ message: 'Friend not found.' })
    }
    
    res.json({
      friend: {
        id: friend._id.toString(),
        name: friend.name,
        email: friend.email,
        avatar: friend.avatar || null,
        balance: friend.balance || 0,
      },
    })
  } catch (error) {
    logger.error('Update friend error', { error, userId: req.user.id, friendId: id })
    res.status(500).json({ message: 'Could not update friend.' })
  }
}

const deleteFriend = async (req, res) => {
  const { id } = req.params
  
  try {
    await friendModel.deleteFriend(id, req.user.id)
    res.json({ ok: true })
  } catch (error) {
    logger.error('Delete friend error', { error, userId: req.user.id, friendId: id })
    res.status(500).json({ message: 'Could not delete friend.' })
  }
}

const settleUp = async (req, res) => {
  const { id } = req.params
  
  try {
    const friend = await friendModel.findById(id, req.user.id)
    if (!friend) {
      return res.status(404).json({ message: 'Friend not found.' })
    }

    const oldBalance = friend.balance || 0
    
    // Reset balance to 0
    await friendModel.updateFriend(id, req.user.id, { balance: 0 })
    
    // Create activity
    try {
      await activityModel.createActivity({
        userId: req.user.id,
        type: 'payment_made',
        description: oldBalance > 0 
          ? `${friend.name} paid you $${Math.abs(oldBalance).toFixed(2)}`
          : `You paid ${friend.name} $${Math.abs(oldBalance).toFixed(2)}`,
        amount: Math.abs(oldBalance),
        date: new Date().toISOString().split('T')[0],
        relatedId: id,
        relatedType: 'friend',
      })
    } catch (activityError) {
      logger.warn('Failed to create activity', { error: activityError })
    }
    
    res.json({ ok: true })
  } catch (error) {
    logger.error('Settle up error', { error, userId: req.user.id, friendId: id })
    res.status(500).json({ message: 'Could not settle up.' })
  }
}

module.exports = {
  listFriends,
  createFriend,
  updateFriend,
  deleteFriend,
  settleUp,
}

