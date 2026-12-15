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
      <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F5F6F8] p-1.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
                isActive
                  ? 'bg-white text-[#111111] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#111111]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  isActive
                    ? 'bg-[#F5F6F8] text-[#111111]'
                    : 'bg-white/70 text-[#6B7280]'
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
                className="inline-flex items-center rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#262626]"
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
                className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[11px] font-medium text-[#6B7280]">
                        {session.id}
                      </span>
                      <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#111111]">
                        {offer?.title || 'Skill Session'}
                      </h3>
                    </div>
                    <StatusBadge label={session.status} />
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <Avatar member={mentor} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{mentor?.name}</p>
                      <p className="text-xs text-[#6B7280]">{offer?.category}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] p-3.5 text-xs">
                    <div className="flex items-center gap-1.5 text-[#111111]">
                      <Calendar className="h-3.5 w-3.5 text-[#6B7280]" />
                      <span>{formatDate(session.startTime)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#111111]">
                      <Clock className="h-3.5 w-3.5 text-[#6B7280]" />
                      <span>{formatTimeRange(session.startTime, session.endTime)}</span>
                    </div>
                    <div className="text-[#6B7280]">
                      Duration: <strong className="text-[#111111]">{session.duration} min</strong>
                    </div>
                    <div className="flex items-center gap-1 text-[#6B7280]">
                      <Coins className="h-3.5 w-3.5 text-[#6D28D9]" />
                      <span>
                        Spent:{' '}
                        <strong className="text-[#111111]">
                          {session.credits} {session.credits === 1 ? 'credit' : 'credits'}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-4 border-t border-[#E5E7EB] pt-4">
                  {session.status === SESSION_STATUS.BOOKED && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#6B7280]">
                        {remaining.formatted}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(session)}
                        className="rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}

                  {session.status === SESSION_STATUS.CANCELLED && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#6B7280]">Refund processed</span>
                      <span className="font-semibold text-emerald-600">
                        +{session.refundAmount ?? 0}{' '}
                        {session.refundAmount === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>
                  )}

                  {session.status === SESSION_STATUS.COMPLETED && (
                    <div>
                      {session.rating ? (
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-[#6B7280]">
                            Your Rating
                          </span>
                          <div className="flex items-center gap-2">
                            <StarRating value={session.rating} />
                            <span className="text-xs font-semibold text-[#111111]">
                              {session.rating}/5
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-[#111111]">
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
                            className="rounded-full bg-[#111111] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#262626] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]"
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
          <div className="space-y-1.5 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Original Cost</span>
              <span className="font-semibold text-[#111111]">
                {cancelTarget.credits} credits
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Refund Rule</span>
              <span className="font-semibold text-[#111111]">
                {refundPreview.percentage}%
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E5E7EB] pt-1.5">
              <span className="text-[#6B7280]">Refund Amount</span>
              <span className="font-semibold text-emerald-600">
                +{refundPreview.amount} {refundPreview.amount === 1 ? 'credit' : 'credits'}
              </span>
            </div>
            <p className="pt-1 text-[11px] text-[#6B7280]">{refundPreview.reason}</p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
