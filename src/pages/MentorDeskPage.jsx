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

  // Create Offer Form State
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
    // Keep any already-added slots aligned with the selected duration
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

    // Reset form on success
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
      {/* Section 1: Mentor Statistics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E8ECF3] bg-white p-4 shadow-xs"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#635BFF]">
                <Icon className="h-4.5 w-4.5" />
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-[#172033]">
                {item.value}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#64748B]">{item.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Section 2: Create Skill Offer */}
        <section className="rounded-2xl border border-[#E8ECF3] bg-white p-6 shadow-xs lg:col-span-6">
          <h2 className="font-display text-lg font-bold text-[#172033]">
            Create Skill Offer
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Publish a new skill session as <strong>{currentMember.name}</strong>. Costs must be
            between {APP_CONFIG.MIN_CREDIT_COST} and {APP_CONFIG.MAX_CREDIT_COST} credits.
          </p>

          <form onSubmit={handleSubmitOffer} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-semibold text-[#172033]"
              >
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Next.js App Router Workshop"
                className="mt-1.5 w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#635BFF] focus:bg-white focus:outline-none"
              />
              {formErrors.title && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{formErrors.title}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold text-[#172033]"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#172033] focus:border-[#635BFF] focus:bg-white focus:outline-none"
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
                  className="block text-xs font-semibold text-[#172033]"
                >
                  Skill Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#172033] focus:border-[#635BFF] focus:bg-white focus:outline-none"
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
                  className="block text-xs font-semibold text-[#172033]"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => handleDurationChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#172033] focus:border-[#635BFF] focus:bg-white focus:outline-none"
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
                  className="block text-xs font-semibold text-[#172033]"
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
                  className="mt-1.5 w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#635BFF] focus:bg-white focus:outline-none"
                />
                {formErrors.creditCost && (
                  <p className="mt-1 text-xs font-medium text-[#EF4444]">
                    {formErrors.creditCost}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-semibold text-[#172033]"
              >
                Description
              </label>
              <textarea
                id="offer-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what learners will build or practice during this session..."
                className="mt-1.5 w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#635BFF] focus:bg-white focus:outline-none"
              />
              {formErrors.description && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">
                  {formErrors.description}
                </p>
              )}
            </div>

            {/* Available Time Slots Builder */}
            <div className="rounded-2xl border border-[#E8ECF3] bg-[#F8FAFC] p-4">
              <label className="block text-xs font-semibold text-[#172033]">
                Available Future Time Slots
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  aria-label="Slot date"
                  className="flex-1 rounded-xl border border-[#E8ECF3] bg-white px-3 py-2 text-xs text-[#172033]"
                />
                <input
                  type="time"
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  aria-label="Slot start time"
                  className="rounded-xl border border-[#E8ECF3] bg-white px-3 py-2 text-xs text-[#172033]"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#172033] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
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
                      className="flex items-center justify-between rounded-xl border border-[#E8ECF3] bg-white px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#172033]">
                        {formatDate(s.startTime)} · {formatTimeRange(s.startTime, s.endTime)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSlots((prev) => prev.filter((item) => item.id !== s.id))}
                        className="rounded-lg p-1 text-[#64748B] hover:bg-rose-50 hover:text-[#EF4444]"
                        aria-label="Remove slot"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {formErrors.slots && (
                <p className="mt-2 text-xs font-medium text-[#EF4444]">{formErrors.slots}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5249F5]"
            >
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Section 3 & 4: Incoming Bookings + Complete Session */}
        <section className="space-y-6 lg:col-span-6">
          <div className="rounded-2xl border border-[#E8ECF3] bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#172033]">
                  Incoming Bookings
                </h2>
                <p className="text-xs text-[#64748B]">
                  Sorted by session start time. Mark completed once the session starts to earn
                  credits.
                </p>
              </div>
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
                      className="rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] font-semibold text-[#64748B]">
                            {booking.id}
                          </span>
                          <h3 className="text-sm font-bold text-[#172033]">
                            {offer?.title || 'Skill Session'}
                          </h3>
                          <p className="text-xs text-[#64748B]">
                            Learner: <strong className="text-[#172033]">{learner?.name}</strong>
                          </p>
                        </div>
                        <StatusBadge label={booking.status} />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                        <span>
                          {formatDate(booking.startTime)} ·{' '}
                          {formatTimeRange(booking.startTime, booking.endTime)}
                        </span>
                        <span className="flex items-center gap-1 font-bold text-[#635BFF]">
                          <Coins className="h-3.5 w-3.5" />
                          {booking.credits} cr
                        </span>
                      </div>

                      {booking.status === SESSION_STATUS.BOOKED && (
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#E8ECF3] pt-3">
                          <span className="text-[11px] text-[#64748B]">
                            {completionCheck.allowed
                              ? 'Session has started — ready to complete'
                              : 'Completable after scheduled start time'}
                          </span>
                          <button
                            type="button"
                            onClick={() => completeSession(booking.id)}
                            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                              completionCheck.allowed
                                ? 'bg-[#16A34A] text-white hover:bg-emerald-700'
                                : 'border border-[#E8ECF3] bg-white text-[#172033] hover:bg-slate-50'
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

          {/* Mentor's Published Offers */}
          <div className="rounded-2xl border border-[#E8ECF3] bg-white p-6 shadow-xs">
            <h2 className="font-display text-base font-bold text-[#172033]">
              Your Published Offers ({mentorOffers.length})
            </h2>
            {mentorOffers.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748B]">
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
                      className="flex items-center justify-between rounded-xl border border-[#E8ECF3] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#172033]">{offer.title}</p>
                        <p className="text-[#64748B]">
                          {offer.category} · {offer.level} · {offer.duration} min
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#635BFF]">{offer.creditCost} cr</p>
                        <p className="text-[#64748B]">{openCount} open slots</p>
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
