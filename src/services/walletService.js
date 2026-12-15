import { generateTransactionId, getMemberBalance } from '../utils/calculations';

export function getWalletBalance(member, transactions) {
  return getMemberBalance(member, transactions);
}

/**
 * Creates a standardized immutable ledger transaction object.
 */
export function createTransaction(
  { memberId, bookingId, type, amount, description },
  existingTransactions = []
) {
  return {
    id: generateTransactionId(existingTransactions),
    memberId,
    bookingId: bookingId || null,
    type,
    amount: Number(amount),
    description,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Exports a member's transactions to a downloadable CSV string.
 */
export function exportTransactionsToCsv(transactions = [], memberName = 'Member') {
  const headers = ['Transaction ID', 'Type', 'Amount', 'Booking ID', 'Description', 'Date'];
  const rows = transactions.map((tx) => [
    tx.id,
    tx.type,
    tx.amount,
    tx.bookingId || '',
    `"${String(tx.description || '').replace(/"/g, '""')}"`,
    new Date(tx.createdAt).toISOString(),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `skillswap-wallet-${memberName.toLowerCase().replace(/\s+/g, '-')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
