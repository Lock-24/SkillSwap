import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  Download,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { TRANSACTION_TYPES } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { exportTransactionsToCsv } from '../services/walletService';
import { formatDateTime } from '../utils/dateUtils';
import { formatSignedCredits } from '../utils/formatters';

export function WalletPage() {
  const { currentMember, currentWalletSummary, transactions } = useApp();
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');

  const memberTransactions = useMemo(() => {
    return transactions
      .filter((tx) => tx.memberId === currentMember.id)
      .filter((tx) => typeFilter === 'all' || tx.type === typeFilter)
      .sort((a, b) => {
        const tA = new Date(a.createdAt).getTime();
        const tB = new Date(b.createdAt).getTime();
        return sortOrder === 'newest' ? tB - tA : tA - tB;
      });
  }, [transactions, currentMember.id, typeFilter, sortOrder]);

  const allMemberTransactions = useMemo(
    () => transactions.filter((tx) => tx.memberId === currentMember.id),
    [transactions, currentMember.id]
  );

  const summaryCards = [
    { label: 'Credits Spent', value: currentWalletSummary.spent, icon: ArrowUpRight },
    { label: 'Credits Earned', value: currentWalletSummary.earned, icon: TrendingUp },
    { label: 'Credits Refunded', value: currentWalletSummary.refunded, icon: RefreshCw },
    { label: 'Transactions', value: currentWalletSummary.totalTransactions, icon: Wallet },
  ];

  return (
    <div className="space-y-6">
      {/* Balance Hero + Summary Cards */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-[#111111] bg-[#111111] p-6 text-white lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-white/70">
                Available Balance
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium">
                <ShieldCheck className="h-3.5 w-3.5" />
                Ledger Verified
              </span>
            </div>
            <div className="mt-5 flex items-baseline gap-2.5">
              <span className="text-5xl font-normal tracking-tight">
                {currentWalletSummary.balance}
              </span>
              <span className="text-sm font-medium text-white/70">credits</span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-white/85">
            <div className="flex items-center justify-between">
              <span className="text-white/70">Opening Balance</span>
              <span className="font-semibold">
                {currentWalletSummary.startingCredits} credits
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-white/70">Net Ledger Activity</span>
              <span className="font-semibold">
                {formatSignedCredits(
                  currentWalletSummary.balance - currentWalletSummary.startingCredits
                )}{' '}
                credits
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-7">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5"
              >
                <Icon className="h-4 w-4 text-[#6B7280]" strokeWidth={1.75} />
                <div className="mt-4">
                  <p className="text-3xl font-normal tracking-tight text-[#111111]">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#6B7280]">{card.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#111111]">
              Transaction Ledger
            </h2>
            <p className="text-xs text-[#6B7280]">
              Every credit spent, refunded, or earned by {currentMember.name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter transactions by type"
              className="rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value={TRANSACTION_TYPES.BOOKING}>Bookings</option>
              <option value={TRANSACTION_TYPES.REFUND}>Refunds</option>
              <option value={TRANSACTION_TYPES.EARNING}>Earnings</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort transactions"
              className="rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            {allMemberTransactions.length > 0 && (
              <button
                type="button"
                onClick={() => exportTransactionsToCsv(allMemberTransactions, currentMember.name)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111111] transition hover:bg-[#F8F9FB]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
            )}
          </div>
        </div>

        {memberTransactions.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={Coins}
              title="No transactions found"
              description={
                typeFilter === 'all'
                  ? `You started with ${currentWalletSummary.startingCredits} credits. Book a session in the marketplace or complete a teaching session to see transactions here.`
                  : 'No transactions match the selected type filter.'
              }
            />
          </div>
        ) : (
          <>
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
                    <th className="py-3 pr-4">Transaction ID</th>
                    <th className="py-3 pr-4">Type</th>
                    <th className="py-3 pr-4">Description</th>
                    <th className="py-3 pr-4">Booking Ref</th>
                    <th className="py-3 pr-4">Date & Time</th>
                    <th className="py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {memberTransactions.map((tx) => {
                    const isPositive = tx.amount > 0;
                    const isNegative = tx.amount < 0;
                    return (
                      <tr key={tx.id} className="hover:bg-[#F8F9FB]">
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#6B7280]">{tx.id}</td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge label={tx.type} variant={tx.type} />
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-[#111111]">
                          {tx.description}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#6B7280]">
                          {tx.bookingId || '—'}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#6B7280]">
                          {formatDateTime(tx.createdAt)}
                        </td>
                        <td className="py-3.5 text-right">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isPositive
                                ? 'text-emerald-600'
                                : isNegative
                                ? 'text-rose-600'
                                : 'text-[#6B7280]'
                            }`}
                          >
                            {isPositive ? (
                              <ArrowDownLeft className="h-3.5 w-3.5" />
                            ) : isNegative ? (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            ) : null}
                            {formatSignedCredits(tx.amount)} cr
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 space-y-3 md:hidden">
              {memberTransactions.map((tx) => {
                const isPositive = tx.amount > 0;
                const isNegative = tx.amount < 0;
                return (
                  <div
                    key={tx.id}
                    className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge label={tx.type} variant={tx.type} />
                      <span
                        className={`text-sm font-semibold ${
                          isPositive
                            ? 'text-emerald-600'
                            : isNegative
                            ? 'text-rose-600'
                            : 'text-[#6B7280]'
                        }`}
                      >
                        {formatSignedCredits(tx.amount)} cr
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#111111]">
                      {tx.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                      <span>Ref: {tx.bookingId || '—'}</span>
                      <span>{formatDateTime(tx.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
