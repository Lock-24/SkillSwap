import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  GraduationCap,
  Plus,
  Search,
  Star,
  Wallet,
} from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';

const SHOWCASE_TABS = [
  { id: 'discover', label: 'Discover', icon: Search },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'teach', label: 'Teach', icon: GraduationCap },
  { id: 'earn', label: 'Earn', icon: Wallet },
];

const SAMPLE_CARDS = [
  {
    title: 'Python Fundamentals',
    mentor: 'Ankush Kumar',
    initials: 'AK',
    rating: '5.0',
    cost: 3,
    slots: '4 open slots',
    tag: 'Programming',
  },
  {
    title: 'UI/UX Design',
    mentor: 'Priya Verma',
    initials: 'PV',
    rating: '5.0',
    cost: 2,
    slots: '3 open slots',
    tag: 'UI/UX',
  },
  {
    title: 'Public Speaking',
    mentor: 'Arjun Mehta',
    initials: 'AM',
    rating: '4.5',
    cost: 2,
    slots: '3 open slots',
    tag: 'Communication',
  },
];

const SAMPLE_SLOTS = [
  { id: 's1', day: 'Tomorrow', time: '10:00 AM – 11:00 AM' },
  { id: 's2', day: 'Thu, Dec 17', time: '02:00 PM – 03:00 PM' },
  { id: 's3', day: 'Fri, Dec 18', time: '05:00 PM – 06:00 PM' },
];

export function LandingShowcase() {
  const [activeTab, setActiveTab] = useState('discover');
  const [isPaused, setIsPaused] = useState(false);
  const [previewSlot, setPreviewSlot] = useState('s1');
  const resumeTimerRef = useRef(null);

  useEffect(() => {
    if (isPaused) return undefined;

    const intervalId = setInterval(() => {
      setActiveTab((prev) => {
        const idx = SHOWCASE_TABS.findIndex((t) => t.id === prev);
        return SHOWCASE_TABS[(idx + 1) % SHOWCASE_TABS.length].id;
      });
    }, 4000);

    return () => clearInterval(intervalId);
  }, [isPaused]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  function handleSelectTab(tabId) {
    setActiveTab(tabId);
    setIsPaused(true);
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 10000);
  }

  return (
    <div className="mx-auto mt-14 max-w-5xl">
      {/* Segmented Tab Bar */}
      <div className="mb-5 flex justify-center">
        <div
          className="hidden items-center rounded-full border border-[var(--border-primary)] p-1.5 backdrop-blur-md sm:inline-flex"
          style={{ backgroundColor: 'var(--surface-primary)' }}
          role="tablist"
          aria-label="SkillSwap product preview tabs"
        >
          {SHOWCASE_TABS.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <Fragment key={tab.id}>
                {index > 0 && (
                  <span className="mx-1 h-4 w-px bg-[var(--border-primary)]" aria-hidden="true" />
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 ${
                    isActive
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  <span>{tab.label}</span>
                </button>
              </Fragment>
            );
          })}
        </div>

        <div
          className="grid w-full grid-cols-2 gap-2 rounded-2xl border border-[var(--border-primary)] p-2 backdrop-blur-md sm:hidden"
          style={{ backgroundColor: 'var(--surface-primary)' }}
          role="tablist"
          aria-label="SkillSwap product preview tabs"
        >
          {SHOWCASE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Showcase Container */}
      <div
        className="relative overflow-hidden rounded-3xl border border-[var(--border-primary)] p-4 backdrop-blur-md sm:p-8 md:h-[500px]"
        style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
      >
        <div className="mb-5 flex items-center justify-between border-b border-[var(--border-primary)] pb-3.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
          </div>
          <span className="text-[11px] font-medium text-[var(--text-secondary)]">
            skillswap.app · Interactive Preview
          </span>
          <span className="rounded-full border border-[var(--border-primary)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
            Demo View
          </span>
        </div>

        {/* Tab 1: DISCOVER */}
        {activeTab === 'discover' && (
          <div key="discover" className="animate-scale-in flex h-[calc(100%-3rem)] flex-col justify-between">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  Skill Marketplace
                </p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  Find Your Next Skill
                </h3>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-4 py-2 text-xs text-[var(--text-secondary)]">
                <Search className="h-3.5 w-3.5" />
                <span>Search Python, Design, Speaking...</span>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {SAMPLE_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full border border-[var(--border-primary)] bg-[var(--surface-solid)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                        {card.tag}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-medium text-[var(--text-primary)]">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {card.rating}
                      </span>
                    </div>
                    <h4 className="mt-4 text-base font-semibold tracking-tight text-[var(--text-primary)]">
                      {card.title}
                    </h4>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--surface-solid)] text-[10px] font-semibold text-[var(--text-primary)]">
                        {card.initials}
                      </span>
                      <span className="text-xs text-[var(--text-secondary)]">{card.mentor}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-primary)] pt-3.5 text-xs">
                    <span className="text-[var(--text-secondary)]">{card.slots}</span>
                    <span className="font-semibold text-[var(--accent)]">{card.cost} credits</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: LEARN */}
        {activeTab === 'learn' && (
          <div key="learn" className="animate-scale-in flex h-[calc(100%-3rem)] flex-col justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                Session Booking
              </p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                Make Time for Learning
              </h3>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-12">
              <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-5 md:col-span-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--surface-solid)] text-xs font-semibold text-[var(--text-primary)]">
                    PV
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">Priya Verma</p>
                    <p className="text-xs text-[var(--text-secondary)]">Design Lead · 5.0 rating</p>
                  </div>
                </div>
                <h4 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
                  UI/UX Design Fundamentals
                </h4>
                <div className="mt-4 space-y-2 border-t border-[var(--border-primary)] pt-4 text-xs text-[var(--text-secondary)]">
                  <div className="flex justify-between">
                    <span>Session Duration</span>
                    <span className="font-medium text-[var(--text-primary)]">60 minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Credit Cost</span>
                    <span className="font-semibold text-[var(--accent)]">2 credits</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-5 md:col-span-7">
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    Select an Open Time Slot
                  </p>
                  <div className="mt-3 space-y-2">
                    {SAMPLE_SLOTS.map((slot) => {
                      const selected = previewSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setPreviewSlot(slot.id)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border-primary)] bg-[var(--surface-solid)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                            <Calendar className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                            {slot.day}
                          </span>
                          <span className="text-[var(--text-secondary)]">{slot.time}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-primary)] pt-4">
                  <span className="text-xs text-[var(--text-secondary)]">100% refund 2h+ prior</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2 text-xs font-medium text-[var(--btn-primary-text)]">
                    Book Session · 2 cr
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: TEACH */}
        {activeTab === 'teach' && (
          <div key="teach" className="animate-scale-in flex h-[calc(100%-3rem)] flex-col justify-between">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  Mentor Desk
                </p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  Turn Your Knowledge Into Value
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2 text-xs font-medium text-[var(--btn-primary-text)]">
                <Plus className="h-3.5 w-3.5" />
                Create Offer
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: 'Active Offers', value: '3' },
                { label: 'Incoming Sessions', value: '4' },
                { label: 'Completed Sessions', value: '12' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4"
                >
                  <p className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4">
              <p className="mb-3 text-xs font-medium text-[var(--text-secondary)]">
                Upcoming Learners
              </p>
              <div className="space-y-2.5">
                {[
                  {
                    learner: 'Rahul Sharma',
                    skill: 'React for Beginners',
                    time: 'Tomorrow · 12:00 PM',
                    status: 'Booked',
                  },
                  {
                    learner: 'Priya Verma',
                    skill: 'Python Fundamentals',
                    time: 'Completed · +3 credits',
                    status: 'Completed',
                  },
                ].map((item) => (
                  <div
                    key={item.learner}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--surface-solid)] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{item.skill}</p>
                      <p className="text-[var(--text-secondary)]">
                        Learner: {item.learner} · {item.time}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]">
                      {item.status === 'Completed' ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Clock className="h-3 w-3 text-[var(--text-secondary)]" />
                      )}
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: EARN */}
        {activeTab === 'earn' && (
          <div key="earn" className="animate-scale-in flex h-[calc(100%-3rem)] flex-col justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                Credit Wallet
              </p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                Every Session Adds Value
              </h3>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">Available Credits</p>
                <p className="mt-2 flex items-center gap-1.5 text-2xl font-semibold text-[var(--text-primary)]">
                  <Coins className="h-5 w-5 text-[var(--accent)]" />
                  14
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">Credits Earned</p>
                <p className="mt-2 text-2xl font-semibold text-emerald-500">+9</p>
              </div>
              <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">Credits Spent</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">5</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4">
              <p className="mb-3 text-xs font-medium text-[var(--text-secondary)]">
                Recent Transactions
              </p>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--surface-solid)] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <ArrowDownLeft className="h-4 w-4 text-emerald-500" />
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">
                        Earned from teaching Python Fundamentals
                      </p>
                      <p className="text-[var(--text-secondary)]">Earning · Completed session</p>
                    </div>
                  </div>
                  <span className="font-semibold text-emerald-500">+3 cr</span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--surface-solid)] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <ArrowUpRight className="h-4 w-4 text-rose-500" />
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">
                        UI/UX Design Fundamentals booking
                      </p>
                      <p className="text-[var(--text-secondary)]">Booking · Confirmed slot</p>
                    </div>
                  </div>
                  <span className="font-semibold text-rose-500">-2 cr</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
