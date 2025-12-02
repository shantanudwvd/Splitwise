import type { Expense, Participant, Settlement } from '../types'

const NEAR_ZERO = 0.009
const formatterCache: Record<string, Intl.NumberFormat> = {}

export const formatCurrency = (amount: number, currency = 'USD') => {
  const formatter =
    formatterCache[currency] ??
    (formatterCache[currency] = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }))
  return formatter.format(amount)
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

export const computeLedger = (participants: Participant[], expenses: Expense[]) => {
  const ledger: Record<string, number> = {}
  participants.forEach((person) => {
    ledger[person.id] = 0
  })

  expenses.forEach((expense) => {
    const share = expense.participants.length
      ? expense.amount / expense.participants.length
      : 0

    ledger[expense.payerId] = (ledger[expense.payerId] ?? 0) + expense.amount

    expense.participants.forEach((participantId) => {
      ledger[participantId] = (ledger[participantId] ?? 0) - share
    })
  })

  return ledger
}

export const computeTotals = (participants: Participant[], expenses: Expense[]) => {
  const paid: Record<string, number> = {}
  const owes: Record<string, number> = {}
  participants.forEach((person) => {
    paid[person.id] = 0
    owes[person.id] = 0
  })

  expenses.forEach((expense) => {
    const share = expense.participants.length
      ? expense.amount / expense.participants.length
      : 0
    paid[expense.payerId] = (paid[expense.payerId] ?? 0) + expense.amount

    expense.participants.forEach((participantId) => {
      owes[participantId] = (owes[participantId] ?? 0) + share
    })
  })

  return { paid, owes }
}

export const buildSettlements = (
  balances: Record<string, number>,
  participants: Participant[],
): Settlement[] => {
  const creditors: { id: string; amount: number }[] = []
  const debtors: { id: string; amount: number }[] = []

  participants.forEach((person) => {
    const balance = balances[person.id] ?? 0
    if (balance > NEAR_ZERO) creditors.push({ id: person.id, amount: balance })
    if (balance < -NEAR_ZERO) debtors.push({ id: person.id, amount: -balance })
  })

  creditors.sort((a, b) => b.amount - a.amount)
  debtors.sort((a, b) => b.amount - a.amount)

  const steps: Settlement[] = []
  let creditorIndex = 0
  let debtorIndex = 0

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const transfer = Math.min(
      creditors[creditorIndex].amount,
      debtors[debtorIndex].amount,
    )

    steps.push({
      fromId: debtors[debtorIndex].id,
      toId: creditors[creditorIndex].id,
      amount: Math.round(transfer * 100) / 100,
    })

    creditors[creditorIndex].amount -= transfer
    debtors[debtorIndex].amount -= transfer

    if (creditors[creditorIndex].amount <= NEAR_ZERO) creditorIndex += 1
    if (debtors[debtorIndex].amount <= NEAR_ZERO) debtorIndex += 1
  }

  return steps
}

export const isSettled = (participants: Participant[], ledger: Record<string, number>) =>
  participants.length > 0 &&
  participants.every((person) => Math.abs(ledger[person.id] ?? 0) <= NEAR_ZERO)

export const NEAR_ZERO_VALUE = NEAR_ZERO
