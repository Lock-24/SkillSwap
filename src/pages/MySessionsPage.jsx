import {
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Coins,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/common/Avatar';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { StarRating } from '../components/common/StarRating';
import { StatusBadge } from '../components/common/StatusBadge';
import { SESSION_STATUS } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import {
  calculateRefund,
  formatDate,
  formatTimeRange,
  getRemainingTime,
} from '../utils/dateUtils';

const TABS = [
  { id: SESSION_STATUS.BOOKED, label: 'Upcoming / Booked' },
  { id: SESSION_STATUS.COMPLETED, label: 'Completed' },
  { id: SESSION_STATUS.CANCELLED, label: 'Cancelled' },
];

export function MySessionsPage() {
  const {
    currentMember,
    sessions,
    offers,
    members,
    cancelSession,
    rateSession,
  } = useApp();

  const [activeTab, setActiveTab] = useState(SESSION_STATUS.BOOKED);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [pendingRatings, setPendingRatings] = useState({});

  const memberSessions = useMemo(
    () => sessions.filter((s) => s.learnerId === currentMember.id),
    [sessions, currentMember.id]
  );

  const counts = useMemo(
    () => ({
      [SESSION_STATUS.BOOKED]: memberSessions.filter(
        (s) => s.status === SESSION_STATUS.BOOKED
      ).length,
      [SESSION_STATUS.COMPLETED]: memberSessions.filter(
        (s) => s.status === SESSION_STATUS.COMPLETED
      ).length,
      [SESSION_STATUS.CANCELLED]: memberSessions.filter(
        (s) => s.status === SESSION_STATUS.CANCELLED
      ).length,
    }),
    [memberSessions]
  );

  const filteredSessions = useMemo(() => {
    return memberSessions
      .filter((s) => s.status === activeTab)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [memberSessions, activeTab]);

  const refundPreview = cancelTarget
    ? calculateRefund(cancelTarget.credits, cancelTarget.startTime)
    : null;

  return (
    <div className="space-y-6">
      {/* Segmented Tabs */}
      <div
        className="inline-flex flex-wrap gap-1.5 rounded-full border border-[var(--border-primary)] p-1.5 backdrop-blur-md"
        style={{ backgroundColor: 'var(--surface-primary)' }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
                isActive
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  isActive
                    ? 'bg-black/15 text-current'
                    : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                {counts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sessions List */}
      {filteredSessions.length === 0 ? (
        <EmptyState
          icon={
            activeTab === SESSION_STATUS.BOOKED
              ? CalendarCheck2
              : activeTab === SESSION_STATUS.COMPLETED
              ? CheckCircle2
              : XCircle
          }
          title={
            activeTab === SESSION_STATUS.BOOKED
              ? 'No upcoming sessions'
              : activeTab === SESSION_STATUS.COMPLETED
              ? 'No completed sessions yet'
              : 'No cancelled sessions'
          }
          description={
            activeTab === SESSION_STATUS.BOOKED
              ? 'Browse the Skill Marketplace to book a session with a peer mentor.'
              : activeTab === SESSION_STATUS.COMPLETED
              ? 'Once a mentor marks your booked session as completed, it will appear here for rating.'
              : 'Cancelled bookings and their refund details appear here.'
          }
          action={
            activeTab === SESSION_STATUS.BOOKED && (
              <Link
                to="/marketplace"
                className="inline-flex items-center rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-medium text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]"
              >
                Explore Marketplace
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredSessions.map((session) => {
            const offer = offers.find((o) => o.id === session.offerId);
            const mentor = members.find((m) => m.id === session.mentorId);
            const remaining = getRemainingTime(session.startTime);
            const selectedStars = pendingRatings[session.id] || 0;

            return (
              <div
                key={session.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md"
                style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                        {session.id}
                      </span>
                      <h3 className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                        {offer?.title || 'Skill Session'}
                      </h3>
                    </div>
                    <StatusBadge label={session.status} />
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <Avatar member={mentor} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {mentor?.name}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{offer?.category}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-3.5 text-xs">
                    <div className="flex items-center gap-1.5 text-[var(--text-primary)]">
                      <Calendar className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                      <span>{formatDate(session.startTime)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[var(--text-primary)]">
                      <Clock className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                      <span>{formatTimeRange(session.startTime, session.endTime)}</span>
                    </div>
                    <div className="text-[var(--text-secondary)]">
                      Duration:{' '}
                      <strong className="text-[var(--text-primary)]">{session.duration} min</strong>
                    </div>
                    <div className="flex items-center gap-1 text-[var(--text-secondary)]">
                      <Coins className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>
                        Spent:{' '}
                        <strong className="text-[var(--text-primary)]">
                          {session.credits} {session.credits === 1 ? 'credit' : 'credits'}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-4 border-t border-[var(--border-primary)] pt-4">
                  {session.status === SESSION_STATUS.BOOKED && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        {remaining.formatted}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(session)}
                        className="rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-1.5 text-xs font-medium text-rose-500 transition hover:bg-rose-500/20"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}

                  {session.status === SESSION_STATUS.CANCELLED && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-secondary)]">Refund processed</span>
                      <span className="font-semibold text-emerald-500">
                        +{session.refundAmount ?? 0}{' '}
                        {session.refundAmount === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>
                  )}

                  {session.status === SESSION_STATUS.COMPLETED && (
                    <div>
                      {session.rating ? (
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-[var(--text-secondary)]">
                            Your Rating
                          </span>
                          <div className="flex items-center gap-2">
                            <StarRating value={session.rating} />
                            <span className="text-xs font-semibold text-[var(--text-primary)]">
                              {session.rating}/5
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-[var(--text-primary)]">
                              Rate mentor:
                            </span>
                            <StarRating
                              interactive
                              size="md"
                              value={selectedStars}
                              onChange={(stars) =>
                                setPendingRatings((prev) => ({ ...prev, [session.id]: stars }))
                              }
                            />
                          </div>
                          <button
                            type="button"
                            disabled={!selectedStars}
                            onClick={() => {
                              rateSession({ sessionId: session.id, stars: selectedStars });
                            }}
                            className="rounded-full bg-[var(--btn-primary-bg)] px-4 py-1.5 text-xs font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Submit Rating
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booked Session?"
        description="Cancelling this booking will release the time slot back to the marketplace."
        confirmLabel="Confirm Cancellation"
        variant="danger"
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            cancelSession(cancelTarget.id);
          }
          setCancelTarget(null);
        }}
      >
        {cancelTarget && refundPreview && (
          <div className="space-y-1.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Original Cost</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {cancelTarget.credits} credits
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Refund Rule</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {refundPreview.percentage}%
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--border-primary)] pt-1.5">
              <span className="text-[var(--text-secondary)]">Refund Amount</span>
              <span className="font-semibold text-emerald-500">
                +{refundPreview.amount} {refundPreview.amount === 1 ? 'credit' : 'credits'}
              </span>
            </div>
            <p className="pt-1 text-[11px] text-[var(--text-secondary)]">
              {refundPreview.reason}
            </p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
