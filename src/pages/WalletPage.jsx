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
    {
      label: 'Credits Spent',
      value: currentWalletSummary.spent,
      icon: ArrowUpRight,
      accent: 'bg-rose-50 text-[#EF4444]',
    },
    {
      label: 'Credits Earned',
      value: currentWalletSummary.earned,
      icon: TrendingUp,
      accent: 'bg-emerald-50 text-[#16A34A]',
    },
    {
      label: 'Credits Refunded',
      value: currentWalletSummary.refunded,
      icon: RefreshCw,
      accent: 'bg-amber-50 text-[#F59E0B]',
    },
    {
      label: 'Total Transactions',
      value: currentWalletSummary.totalTransactions,
      icon: Wallet,
      accent: 'bg-[#635BFF]/10 text-[#635BFF]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Balance Hero + Summary Cards */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#635BFF] to-[#8B5CF6] p-6 text-white shadow-lg shadow-[#635BFF]/20 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Available Credit Balance
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                Ledger Verified
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold sm:text-5xl">
                {currentWalletSummary.balance}
              </span>
              <span className="text-sm font-medium text-white/85">credits</span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-white/10 p-3.5 text-xs text-white/90">
            <div className="flex items-center justify-between">
              <span>Opening Balance</span>
              <span className="font-semibold">
                {currentWalletSummary.startingCredits} credits
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span>Net Ledger Activity</span>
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
                className="flex flex-col justify-between rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-4">
                  <p className="font-display text-2xl font-extrabold text-[#172033]">
                    {card.value}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#64748B]">{card.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8ECF3] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-[#172033]">
              Transaction Ledger
            </h2>
            <p className="text-xs text-[#64748B]">
              Every credit spent, refunded, or earned by {currentMember.name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter transactions by type"
              className="rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#635BFF] focus:outline-none"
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
              className="rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#635BFF] focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            {allMemberTransactions.length > 0 && (
              <button
                type="button"
                onClick={() => exportTransactionsToCsv(allMemberTransactions, currentMember.name)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8ECF3] bg-white px-3 py-2 text-xs font-semibold text-[#172033] transition hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-[#635BFF]" />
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
            {/* Desktop Table */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8ECF3] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3 pr-4">Transaction ID</th>
                    <th className="py-3 pr-4">Type</th>
                    <th className="py-3 pr-4">Description</th>
                    <th className="py-3 pr-4">Booking Ref</th>
                    <th className="py-3 pr-4">Date & Time</th>
                    <th className="py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8ECF3]">
                  {memberTransactions.map((tx) => {
                    const isPositive = tx.amount > 0;
                    const isNegative = tx.amount < 0;
                    return (
                      <tr key={tx.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#64748B]">{tx.id}</td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge label={tx.type} variant={tx.type} />
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-[#172033]">
                          {tx.description}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#64748B]">
                          {tx.bookingId || '—'}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#64748B]">
                          {formatDateTime(tx.createdAt)}
                        </td>
                        <td className="py-3.5 text-right">
                          <span
                            className={`inline-flex items-center gap-1 font-bold ${
                              isPositive
                                ? 'text-[#16A34A]'
                                : isNegative
                                ? 'text-[#EF4444]'
                                : 'text-[#64748B]'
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

            {/* Mobile Cards */}
            <div className="mt-4 space-y-3 md:hidden">
              {memberTransactions.map((tx) => {
                const isPositive = tx.amount > 0;
                const isNegative = tx.amount < 0;
                return (
                  <div
                    key={tx.id}
                    className="rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge label={tx.type} variant={tx.type} />
                      <span
                        className={`text-sm font-bold ${
                          isPositive
                            ? 'text-[#16A34A]'
                            : isNegative
                            ? 'text-[#EF4444]'
                            : 'text-[#64748B]'
                        }`}
                      >
                        {formatSignedCredits(tx.amount)} cr
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#172033]">
                      {tx.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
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
