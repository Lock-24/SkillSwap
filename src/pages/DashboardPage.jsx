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

  // Upcoming booked sessions for current member (learner)
  const upcomingSessions = sessions
    .filter(
      (s) => s.learnerId === currentMember.id && s.status === SESSION_STATUS.BOOKED
    )
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 4);

  // Recently completed sessions (either as learner or mentor)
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

  // Recommended skills: prioritize categories the learner has previously booked, exclude own offers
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

  // Popular mentors ranked by completed teaching sessions + average offer rating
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

  // Recent transactions for current member
  const recentTransactions = transactions
    .filter((tx) => tx.memberId === currentMember.id)
    .slice(0, 5);

  const statCards = [
    {
      label: 'Available Credits',
      value: currentBalance,
      icon: Coins,
      accent: 'bg-[#635BFF]/10 text-[#635BFF]',
    },
    {
      label: 'Active Bookings',
      value: learnerStats.activeBookings,
      icon: CalendarCheck2,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Completed Sessions',
      value: learnerStats.completedSessions,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-[#16A34A]',
    },
    {
      label: 'Skills Offered',
      value: mentorStats.totalOffers,
      icon: Briefcase,
      accent: 'bg-purple-50 text-[#8B5CF6]',
    },
    {
      label: 'Total Credits Earned',
      value: mentorStats.totalCreditsEarned,
      icon: TrendingUp,
      accent: 'bg-amber-50 text-[#F59E0B]',
    },
    {
      label: 'Total Learning Sessions',
      value: learnerStats.totalLearningSessions,
      icon: BookOpen,
      accent: 'bg-indigo-50 text-indigo-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8ECF3] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Avatar member={currentMember} size="lg" />
          <div>
            <h2 className="font-display text-xl font-bold text-[#172033]">
              Welcome back, {currentMember.name}
            </h2>
            <p className="text-sm text-[#64748B]">{currentMember.role}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 rounded-xl bg-[#635BFF] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#5249F5]"
          >
            <Compass className="h-4 w-4" />
            <span>Book a Skill</span>
          </Link>
          <Link
            to="/mentor-desk"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E8ECF3] bg-white px-4 py-2.5 text-sm font-semibold text-[#172033] transition hover:bg-slate-50"
          >
            <PlusCircle className="h-4 w-4 text-[#635BFF]" />
            <span>Create Offer</span>
          </Link>
          <Link
            to="/wallet"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E8ECF3] bg-white px-4 py-2.5 text-sm font-semibold text-[#172033] transition hover:bg-slate-50"
          >
            <Wallet className="h-4 w-4 text-[#64748B]" />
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
              className="rounded-2xl border border-[#E8ECF3] bg-white p-4 shadow-xs"
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-[#172033]">
                {card.value}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#64748B]">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upcoming Sessions */}
        <section className="rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#172033]">
              Upcoming Learning Sessions
            </h3>
            <Link
              to="/sessions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline"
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5249F5]"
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
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar member={mentor} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-[#172033]">
                          {offer?.title || 'Skill Session'}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          with {mentor?.name} · {formatDate(session.startTime)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="flex items-center gap-1 text-xs font-medium text-[#172033]">
                        <Clock className="h-3.5 w-3.5 text-[#64748B]" />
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
        <section className="rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#172033]">
              Recent Transactions
            </h3>
            <Link
              to="/wallet"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline"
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
                    className="flex items-center justify-between rounded-xl border border-[#E8ECF3] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-medium text-[#172033]">
                        {tx.description}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {formatDateTime(tx.createdAt)} · <span className="capitalize">{tx.type}</span>
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-bold ${
                        isPositive
                          ? 'text-[#16A34A]'
                          : tx.amount < 0
                          ? 'text-[#EF4444]'
                          : 'text-[#64748B]'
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
        <section className="rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#172033]">
                Recommended Skills
              </h3>
              <p className="text-xs text-[#64748B]">
                {bookedCategories.size > 0
                  ? 'Tailored from your booked categories and top ratings'
                  : 'Top-rated skills available to book right now'}
              </p>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline"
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
                    className="rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] p-3.5 transition hover:border-[#635BFF]/40 hover:bg-white"
                  >
                    <span className="text-[11px] font-semibold text-[#635BFF]">
                      {offer.category}
                    </span>
                    <h4 className="mt-1 line-clamp-1 text-sm font-bold text-[#172033]">
                      {offer.title}
                    </h4>
                    <p className="mt-1 text-xs text-[#64748B]">by {mentor?.name}</p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 font-semibold text-[#172033]">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {ratingCount > 0 ? averageRating : 'New'}
                      </span>
                      <span className="font-bold text-[#635BFF]">{offer.creditCost} cr</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Popular Mentors & Recently Completed */}
        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-[#635BFF]" />
              <h3 className="font-display text-base font-bold text-[#172033]">
                Popular Mentors
              </h3>
            </div>
            <div className="space-y-2.5">
              {popularMentors.map((item) => (
                <div
                  key={item.member.id}
                  className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3 py-2"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar member={item.member} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-[#172033]">
                        {item.member.name}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {item.offersCount} offers · {item.completedCount} taught
                      </p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-semibold text-[#172033] shadow-2xs">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {item.avgRating || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs">
            <h3 className="mb-3 font-display text-base font-bold text-[#172033]">
              Recently Completed
            </h3>
            {recentlyCompleted.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No completed sessions yet. Completed learning or teaching sessions will appear here.
              </p>
            ) : (
              <div className="space-y-2">
                {recentlyCompleted.map((s) => {
                  const offer = offers.find((o) => o.id === s.offerId);
                  return (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl border border-[#E8ECF3] px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#172033]">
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
