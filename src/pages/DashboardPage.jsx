import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  PlusCircle,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/common/Avatar';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { SESSION_STATUS } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import {
  getLearnerStats,
  getMentorStats,
  getOfferRatingStats,
} from '../utils/calculations';
import {
  formatDate,
  formatDateTime,
  formatTimeRange,
  getAvailableSlots,
} from '../utils/dateUtils';
import { formatSignedCredits } from '../utils/formatters';

export function DashboardPage() {
  const {
    currentMember,
    currentBalance,
    members,
    offers,
    sessions,
    transactions,
  } = useApp();

  const learnerStats = getLearnerStats(currentMember.id, sessions);
  const mentorStats = getMentorStats(currentMember.id, offers, sessions, transactions);

  const upcomingSessions = sessions
    .filter(
      (s) => s.learnerId === currentMember.id && s.status === SESSION_STATUS.BOOKED
    )
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 4);

  const recentlyCompleted = sessions
    .filter(
      (s) =>
        (s.learnerId === currentMember.id || s.mentorId === currentMember.id) &&
        s.status === SESSION_STATUS.COMPLETED
    )
    .sort(
      (a, b) =>
        new Date(b.completedAt || b.endTime).getTime() -
        new Date(a.completedAt || a.endTime).getTime()
    )
    .slice(0, 4);

  const bookedCategories = new Set(
    sessions
      .filter((s) => s.learnerId === currentMember.id)
      .map((s) => offers.find((o) => o.id === s.offerId)?.category)
      .filter(Boolean)
  );

  const recommendedSkills = offers
    .filter(
      (o) =>
        o.mentorId !== currentMember.id &&
        getAvailableSlots(o, sessions).length > 0
    )
    .sort((a, b) => {
      const aMatch = bookedCategories.has(a.category) ? 1 : 0;
      const bMatch = bookedCategories.has(b.category) ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return getOfferRatingStats(b).averageRating - getOfferRatingStats(a).averageRating;
    })
    .slice(0, 3);

  const popularMentors = [...members]
    .map((m) => {
      const mStats = getMentorStats(m.id, offers, sessions, transactions);
      const mOffers = offers.filter((o) => o.mentorId === m.id);
      const allRatings = mOffers.flatMap((o) => o.ratings || []);
      const avgRating =
        allRatings.length > 0
          ? Number(
              (
                allRatings.reduce((acc, r) => acc + r.stars, 0) / allRatings.length
              ).toFixed(1)
            )
          : 0;
      return {
        member: m,
        completedCount: mStats.completedTeachingSessions,
        offersCount: mStats.totalOffers,
        avgRating,
      };
    })
    .sort((a, b) => b.completedCount - a.completedCount || b.avgRating - a.avgRating);

  const recentTransactions = transactions
    .filter((tx) => tx.memberId === currentMember.id)
    .slice(0, 5);

  const statCards = [
    { label: 'Available Credits', value: currentBalance, icon: Coins, highlight: true },
    { label: 'Active Bookings', value: learnerStats.activeBookings, icon: CalendarCheck2 },
    { label: 'Completed Sessions', value: learnerStats.completedSessions, icon: CheckCircle2 },
    { label: 'Skills Offered', value: mentorStats.totalOffers, icon: Briefcase },
    { label: 'Credits Earned', value: mentorStats.totalCreditsEarned, icon: TrendingUp },
    { label: 'Learning Sessions', value: learnerStats.totalLearningSessions, icon: BookOpen },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div
        className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md sm:flex-row sm:items-center"
        style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex items-center gap-4">
          <Avatar member={currentMember} size="lg" />
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Welcome back, {currentMember.name}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{currentMember.role}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)]"
          >
            <Compass className="h-4 w-4" />
            <span>Book a Skill</span>
          </Link>
          <Link
            to="/mentor-desk"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Create Offer</span>
          </Link>
          <Link
            to="/wallet"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
          >
            <Wallet className="h-4 w-4 text-[var(--text-secondary)]" />
            <span>Wallet</span>
          </Link>
        </div>
      </div>

      {/* 6 Dynamic Statistics */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[var(--border-primary)] p-5 backdrop-blur-md transition hover:border-[var(--border-strong)]"
              style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center justify-between">
                <Icon
                  className={`h-4 w-4 ${
                    card.highlight ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                  }`}
                  strokeWidth={1.75}
                />
              </div>
              <p className="mt-4 text-3xl font-normal tracking-tight text-[var(--text-primary)]">
                {card.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upcoming Sessions */}
        <section
          className="rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md lg:col-span-7"
          style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              Upcoming Learning Sessions
            </h3>
            <Link
              to="/sessions"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] hover:underline"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingSessions.length === 0 ? (
            <EmptyState
              icon={CalendarCheck2}
              title="No upcoming sessions"
              description="Explore the Skill Marketplace to book your next 1-on-1 learning session."
              action={
                <Link
                  to="/marketplace"
                  className="inline-flex items-center rounded-full bg-[var(--btn-primary-bg)] px-5 py-2 text-xs font-medium text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]"
                >
                  Explore Marketplace
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {upcomingSessions.map((session) => {
                const offer = offers.find((o) => o.id === session.offerId);
                const mentor = members.find((m) => m.id === session.mentorId);
                return (
                  <div
                    key={session.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar member={mentor} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {offer?.title || 'Skill Session'}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          with {mentor?.name} · {formatDate(session.startTime)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="flex items-center gap-1 text-xs font-medium text-[var(--text-primary)]">
                        <Clock className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                        {formatTimeRange(session.startTime, session.endTime)}
                      </span>
                      <StatusBadge label={session.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Transactions */}
        <section
          className="rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md lg:col-span-5"
          style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              Recent Transactions
            </h3>
            <Link
              to="/wallet"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] hover:underline"
            >
              <span>Full ledger</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No transactions yet"
              description="Your opening balance is 10 credits. Book or teach a session to see ledger activity."
            />
          ) : (
            <div className="space-y-2.5">
              {recentTransactions.map((tx) => {
                const isPositive = tx.amount > 0;
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {tx.description}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {formatDateTime(tx.createdAt)} · <span className="capitalize">{tx.type}</span>
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold ${
                        isPositive
                          ? 'text-emerald-500'
                          : tx.amount < 0
                          ? 'text-rose-500'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {formatSignedCredits(tx.amount)} cr
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recommended Skills */}
        <section
          className="rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md lg:col-span-7"
          style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                Recommended Skills
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {bookedCategories.size > 0
                  ? 'Based on your booked categories and peer ratings'
                  : 'Top-rated skills available to book right now'}
              </p>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] hover:underline"
            >
              <span>Browse all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recommendedSkills.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No recommendations available"
              description="All external skill offers are currently fully booked."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {recommendedSkills.map((offer) => {
                const mentor = members.find((m) => m.id === offer.mentorId);
                const { averageRating, ratingCount } = getOfferRatingStats(offer);
                return (
                  <Link
                    key={offer.id}
                    to="/marketplace"
                    className="rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4 transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                  >
                    <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                      {offer.category}
                    </span>
                    <h4 className="mt-1 line-clamp-1 text-sm font-semibold text-[var(--text-primary)]">
                      {offer.title}
                    </h4>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">by {mentor?.name}</p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 font-medium text-[var(--text-primary)]">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {ratingCount > 0 ? averageRating : 'New'}
                      </span>
                      <span className="font-semibold text-[var(--accent)]">
                        {offer.creditCost} cr
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Popular Mentors & Recently Completed */}
        <section className="space-y-6 lg:col-span-5">
          <div
            className="rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md"
            style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
          >
            <div className="mb-3 flex items-center gap-2">
              <Award className="h-4 w-4 text-[var(--text-primary)]" />
              <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                Popular Mentors
              </h3>
            </div>
            <div className="space-y-2.5">
              {popularMentors.map((item) => (
                <div
                  key={item.member.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar member={item.member} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {item.member.name}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {item.offersCount} offers · {item.completedCount} taught
                      </p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 rounded-full border border-[var(--border-primary)] bg-[var(--surface-solid)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)]">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {item.avgRating || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md"
            style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
          >
            <h3 className="mb-3 text-base font-semibold tracking-tight text-[var(--text-primary)]">
              Recently Completed
            </h3>
            {recentlyCompleted.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                No completed sessions yet. Completed learning or teaching sessions will appear here.
              </p>
            ) : (
              <div className="space-y-2">
                {recentlyCompleted.map((s) => {
                  const offer = offers.find((o) => o.id === s.offerId);
                  return (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-3.5 py-2 text-xs"
                    >
                      <span className="font-medium text-[var(--text-primary)]">
                        {offer?.title || 'Skill Session'}
                      </span>
                      <StatusBadge label="Completed" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
