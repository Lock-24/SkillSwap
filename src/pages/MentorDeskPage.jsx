import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  APP_CONFIG,
  CATEGORIES,
  SESSION_DURATIONS,
  SESSION_STATUS,
  SKILL_LEVELS,
} from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { getMentorStats } from '../utils/calculations';
import {
  canCompleteSession,
  formatDate,
  formatTimeRange,
  getAvailableSlots,
} from '../utils/dateUtils';

function getDefaultSlotDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function MentorDeskPage() {
  const {
    currentMember,
    members,
    offers,
    sessions,
    transactions,
    createOffer,
    completeSession,
    addToast,
  } = useApp();

  const mentorStats = getMentorStats(currentMember.id, offers, sessions, transactions);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(SKILL_LEVELS[0]);
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [description, setDescription] = useState('');
  const [slots, setSlots] = useState([]);
  const [slotDate, setSlotDate] = useState(getDefaultSlotDate);
  const [slotTime, setSlotTime] = useState('10:00');
  const [formErrors, setFormErrors] = useState({});

  const mentorOffers = useMemo(
    () => offers.filter((o) => o.mentorId === currentMember.id),
    [offers, currentMember.id]
  );

  const incomingBookings = useMemo(() => {
    return sessions
      .filter((s) => s.mentorId === currentMember.id)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [sessions, currentMember.id]);

  function handleAddSlot() {
    if (!slotDate || !slotTime) {
      addToast('Please select both a date and start time for the slot.', 'error');
      return;
    }
    const start = new Date(`${slotDate}T${slotTime}:00`);
    if (Number.isNaN(start.getTime())) {
      addToast('Invalid date or time selected.', 'error');
      return;
    }
    if (start.getTime() <= Date.now()) {
      addToast('Time slot must be in the future.', 'error');
      return;
    }
    const end = new Date(start.getTime() + Number(duration) * 60 * 1000);
    const duplicate = slots.some(
      (s) => new Date(s.startTime).getTime() === start.getTime()
    );
    if (duplicate) {
      addToast('This time slot is already added.', 'error');
      return;
    }

    setSlots((prev) => [
      ...prev,
      {
        id: `new_slot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      },
    ]);
    setFormErrors((prev) => ({ ...prev, slots: undefined }));
  }

  function handleDurationChange(newDuration) {
    const dur = Number(newDuration);
    setDuration(dur);
    setSlots((prev) =>
      prev.map((s) => {
        const start = new Date(s.startTime);
        const end = new Date(start.getTime() + dur * 60 * 1000);
        return { ...s, endTime: end.toISOString() };
      })
    );
  }

  function handleSubmitOffer(e) {
    e.preventDefault();
    const result = createOffer({
      title,
      category,
      level,
      duration: Number(duration),
      creditCost: Number(creditCost),
      description,
      slots,
    });

    if (!result.success) {
      setFormErrors(result.errors || {});
      return;
    }

    setTitle('');
    setCategory(CATEGORIES[0]);
    setLevel(SKILL_LEVELS[0]);
    setDuration(60);
    setCreditCost(3);
    setDescription('');
    setSlots([]);
    setFormErrors({});
  }

  const statItems = [
    { label: 'Total Offers', value: mentorStats.totalOffers, icon: Briefcase },
    { label: 'Incoming Bookings', value: mentorStats.totalIncomingBookings, icon: Calendar },
    { label: 'Active Teaching', value: mentorStats.activeTeachingSessions, icon: Clock },
    { label: 'Completed Teaching', value: mentorStats.completedTeachingSessions, icon: CheckCircle2 },
    { label: 'Credits Earned', value: mentorStats.totalCreditsEarned, icon: TrendingUp },
  ];

  return (
    <div className="space-y-6">
      {/* Mentor Statistics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[var(--border-primary)] p-5 backdrop-blur-md"
              style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
            >
              <Icon className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.75} />
              <p className="mt-4 text-3xl font-normal tracking-tight text-[var(--text-primary)]">
                {item.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                {item.label}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Create Skill Offer */}
        <section
          className="rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md lg:col-span-6"
          style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
        >
          <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Create Skill Offer
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Publish a new skill session as{' '}
            <strong className="text-[var(--text-primary)]">{currentMember.name}</strong>. Costs must be
            between {APP_CONFIG.MIN_CREDIT_COST} and {APP_CONFIG.MAX_CREDIT_COST} credits.
          </p>

          <form onSubmit={handleSubmitOffer} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Next.js App Router Workshop"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              {formErrors.title && (
                <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.title}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-medium text-[var(--text-primary)]"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-medium text-[var(--text-primary)]"
                >
                  Skill Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {SKILL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-medium text-[var(--text-primary)]"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => handleDurationChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {SESSION_DURATIONS.map((dur) => (
                    <option key={dur} value={dur}>
                      {dur} minutes
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="block text-xs font-medium text-[var(--text-primary)]"
                >
                  Credit Cost (1–5)
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={APP_CONFIG.MIN_CREDIT_COST}
                  max={APP_CONFIG.MAX_CREDIT_COST}
                  value={creditCost}
                  onChange={(e) => setCreditCost(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
                {formErrors.creditCost && (
                  <p className="mt-1 text-xs font-medium text-rose-500">
                    {formErrors.creditCost}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Description
              </label>
              <textarea
                id="offer-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what learners will build or practice during this session..."
                className="mt-1.5 w-full rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              {formErrors.description && (
                <p className="mt-1 text-xs font-medium text-rose-500">
                  {formErrors.description}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4">
              <label className="block text-xs font-medium text-[var(--text-primary)]">
                Available Future Time Slots
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  aria-label="Slot date"
                  className="flex-1 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="time"
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  aria-label="Slot start time"
                  className="rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2 text-xs font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Slot</span>
                </button>
              </div>

              {slots.length > 0 && (
                <div className="mt-3 space-y-2">
                  {slots.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--surface-solid)] px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[var(--text-primary)]">
                        {formatDate(s.startTime)} · {formatTimeRange(s.startTime, s.endTime)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSlots((prev) => prev.filter((item) => item.id !== s.id))}
                        className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-rose-500/15 hover:text-rose-500"
                        aria-label="Remove slot"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {formErrors.slots && (
                <p className="mt-2 text-xs font-medium text-rose-500">{formErrors.slots}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[var(--btn-primary-bg)] px-5 py-3 text-sm font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)]"
            >
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Incoming Bookings & Published Offers */}
        <section className="space-y-6 lg:col-span-6">
          <div
            className="rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md"
            style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
          >
            <div className="mb-4">
              <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                Incoming Bookings
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Sorted by session start time. Mark completed once the session starts to earn
                credits.
              </p>
            </div>

            {incomingBookings.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No incoming bookings yet"
                description="When peers book your skill offers, their sessions will appear here."
              />
            ) : (
              <div className="space-y-3">
                {incomingBookings.map((booking) => {
                  const offer = offers.find((o) => o.id === booking.offerId);
                  const learner = members.find((m) => m.id === booking.learnerId);
                  const completionCheck = canCompleteSession(
                    booking,
                    currentMember.id,
                    new Date()
                  );

                  return (
                    <div
                      key={booking.id}
                      className="rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                            {booking.id}
                          </span>
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {offer?.title || 'Skill Session'}
                          </h3>
                          <p className="text-xs text-[var(--text-secondary)]">
                            Learner:{' '}
                            <strong className="text-[var(--text-primary)]">{learner?.name}</strong>
                          </p>
                        </div>
                        <StatusBadge label={booking.status} />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                        <span>
                          {formatDate(booking.startTime)} ·{' '}
                          {formatTimeRange(booking.startTime, booking.endTime)}
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-[var(--accent)]">
                          <Coins className="h-3.5 w-3.5" />
                          {booking.credits} cr
                        </span>
                      </div>

                      {booking.status === SESSION_STATUS.BOOKED && (
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--border-primary)] pt-3">
                          <span className="text-[11px] text-[var(--text-secondary)]">
                            {completionCheck.allowed
                              ? 'Session has started — ready to complete'
                              : 'Completable after scheduled start time'}
                          </span>
                          <button
                            type="button"
                            onClick={() => completeSession(booking.id)}
                            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                              completionCheck.allowed
                                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]'
                                : 'border border-[var(--border-primary)] bg-[var(--surface-solid)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                            }`}
                          >
                            Complete Session
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className="rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md"
            style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
          >
            <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              Your Published Offers ({mentorOffers.length})
            </h2>
            {mentorOffers.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                You haven&apos;t created any skill offers yet. Use the form to publish your first
                offer.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {mentorOffers.map((offer) => {
                  const openCount = getAvailableSlots(offer, sessions).length;
                  return (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">{offer.title}</p>
                        <p className="text-[var(--text-secondary)]">
                          {offer.category} · {offer.level} · {offer.duration} min
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[var(--accent)]">{offer.creditCost} cr</p>
                        <p className="text-[var(--text-secondary)]">{openCount} open slots</p>
                      </div>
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
