const { getDb } = require('../config/database')
const logger = require('../config/logger')

const normalizeDate = (value) => {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

const generateInsightsSummary = (insights) => {
  const overall = insights?.totals?.overall || 0
  const categories = insights?.totals?.byCategory || {}
  const people = insights?.totals?.byPerson || {}
  const topCategory =
    Object.entries(categories).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Other'
  const topPayer = Object.entries(people).sort((a, b) => b[1] - a[1])[0]?.[0]
  const payerText = topPayer ? `${topPayer} spent the most.` : ''
  return `In this period, the group spent ${overall.toFixed(
    2,
  )}. Top category: ${topCategory}. ${payerText}`.trim()
}

const getGroupInsights = async ({ userId, groupId, startDate, endDate, memberGroupIds = [] }) => {
  const db = getDb()
  let match
  if (groupId) {
    if (!memberGroupIds.includes(groupId)) return { insights: null, summary: null }
    match = { groupId }
  } else {
    match = { userId, groupId: { $in: [null, undefined] } }
  }

  const start = normalizeDate(startDate)
  const end = normalizeDate(endDate)
  if (start || end) {
    match.createdAt = {}
    if (start) match.createdAt.$gte = start
    if (end) match.createdAt.$lte = end
  }

  const pipeline = [
    { $match: match },
    {
      $addFields: {
        participantShares: {
          $cond: [
            { $gt: [{ $size: { $ifNull: ['$splits', []] } }, 0] },
            '$splits',
            {
              $map: {
                input: '$participants',
                as: 'pid',
                in: {
                  userId: '$$pid',
                  shareAmount: {
                    $cond: [
                      { $gt: [{ $size: { $ifNull: ['$participants', []] } }, 0] },
                      { $divide: ['$amount', { $max: [{ $size: '$participants' }, 1] }] },
                      '$amount',
                    ],
                  },
                },
              },
            },
          ],
        },
      },
    },
    {
      $facet: {
        overall: [{ $group: { _id: null, total: { $sum: '$amount' } } }],
        byCategory: [
          { $group: { _id: '$category', total: { $sum: '$amount' } } },
        ],
        shares: [
          { $unwind: '$participantShares' },
          {
            $group: {
              _id: '$participantShares.userId',
              share: { $sum: '$participantShares.shareAmount' },
            },
          },
        ],
        paid: [
          { $group: { _id: '$payerId', paid: { $sum: '$amount' } } },
        ],
      },
    },
  ]

  const [result] = await db.collection('expenses').aggregate(pipeline).toArray()

  const totals = {
    overall: result?.overall?.[0]?.total || 0,
    byPerson: Object.fromEntries((result?.shares || []).map((row) => [row._id, row.share])),
    byCategory: Object.fromEntries(
      (result?.byCategory || []).map((row) => [row._id || 'Other', row.total]),
    ),
  }

  const paidMap = Object.fromEntries((result?.paid || []).map((row) => [row._id, row.paid]))
  const netBalances = {}
  const allIds = new Set([
    ...Object.keys(totals.byPerson),
    ...Object.keys(paidMap),
  ])
  allIds.forEach((id) => {
    const paid = paidMap[id] || 0
    const share = totals.byPerson[id] || 0
    netBalances[id] = paid - share
  })

  const insights = {
    groupId: groupId || null,
    timeRange: {
      startDate: start || null,
      endDate: end || null,
    },
    totals,
    netBalances,
  }

  return {
    insights,
    summary: generateInsightsSummary({ ...insights, totals }),
  }
}

module.exports = {
  getGroupInsights,
  generateInsightsSummary,
}
