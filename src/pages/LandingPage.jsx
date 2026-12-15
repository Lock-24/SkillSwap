import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/common/Avatar';
import { StatusBadge } from '../components/common/StatusBadge';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { getOfferRatingStats } from '../utils/calculations';
import { getAvailableSlots } from '../utils/dateUtils';

export function LandingPage() {
  const { offers, members, sessions } = useApp();

  const featuredOffers = offers.slice(0, 4);
  const totalOpenSlots = offers.reduce(
    (sum, offer) => sum + getAvailableSlots(offer, sessions).length,
    0
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033]">
      {/* 1. Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E8ECF3] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#635BFF] to-[#8B5CF6] text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-[#172033]">
                {APP_CONFIG.APP_NAME}
              </span>
              <span className="hidden text-xs text-[#64748B] sm:inline">
                {' '}
                · {APP_CONFIG.TAGLINE}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#64748B] md:flex">
            <a href="#how-it-works" className="transition hover:text-[#172033]">
              How It Works
            </a>
            <a href="#featured-skills" className="transition hover:text-[#172033]">
              Featured Skills
            </a>
            <a href="#why-skillswap" className="transition hover:text-[#172033]">
              Why SkillSwap
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-[#635BFF]/25 bg-[#635BFF]/8 px-3 py-1 text-xs font-semibold text-[#635BFF]">
              Roll No: {APP_CONFIG.STUDENT_ROLL_NUMBER}
            </span>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BFF] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5249F5]"
            >
              <span>Enter SkillSwap</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E8ECF3] bg-white">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#635BFF]/6 via-[#8B5CF6]/4 to-transparent" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8ECF3] bg-[#F8FAFC] px-3.5 py-1 text-xs font-semibold text-[#172033]">
                <Coins className="h-3.5 w-3.5 text-[#635BFF]" />
                {APP_CONFIG.TAGLINE}
              </span>
              <span className="inline-flex items-center rounded-full border border-[#635BFF]/25 bg-[#635BFF]/10 px-3.5 py-1 text-xs font-bold text-[#635BFF]">
                Student Roll Number: {APP_CONFIG.STUDENT_ROLL_NUMBER}
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#172033] sm:text-5xl sm:leading-[1.12]">
              Your Skills Have Value. Start Sharing Them.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#64748B] sm:text-lg">
              Learn something new, teach what you know, and exchange knowledge with your community.
              No money required. Just skills, time, and credits.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#635BFF] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#635BFF]/20 transition hover:bg-[#5249F5]"
              >
                <Compass className="h-4.5 w-4.5" />
                <span>Explore Marketplace</span>
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#E8ECF3] bg-white px-6 py-3.5 text-sm font-semibold text-[#172033] transition hover:bg-slate-50"
              >
                <span>How It Works</span>
              </a>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#635BFF] transition hover:text-[#5249F5]"
              >
                <span>Explore Demo Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-[#64748B]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                No sign-up required
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                10 starting credits per member
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                4 interactive demo profiles
              </span>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E8ECF3] bg-[#F8FAFC] p-5 shadow-xl shadow-slate-900/5">
              <div className="rounded-2xl border border-[#E8ECF3] bg-white p-5">
                <div className="flex items-center justify-between border-b border-[#E8ECF3] pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      Time-Credit Ledger Example
                    </p>
                    <p className="mt-0.5 text-base font-bold text-[#172033]">
                      1-on-1 Peer Exchange
                    </p>
                  </div>
                  <span className="rounded-xl bg-[#635BFF]/10 px-3 py-1 text-xs font-bold text-[#635BFF]">
                    Zero Money
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] p-3">
                    <div className="flex items-center gap-3">
                      <Avatar member={members[0]} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-[#172033]">Python Fundamentals</p>
                        <p className="text-xs text-[#64748B]">Mentor: {members[0]?.name}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-rose-600">-3 credits</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] p-3">
                    <div className="flex items-center gap-3">
                      <Avatar member={members[2]} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-[#172033]">Teach UI/UX Session</p>
                        <p className="text-xs text-[#64748B]">Earned on completion</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#16A34A]">+3 credits</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-[#E8ECF3] bg-gradient-to-r from-[#635BFF]/8 to-[#8B5CF6]/8 px-4 py-3">
                  <span className="text-xs font-medium text-[#172033]">
                    Transparent, reconciled credit balance
                  </span>
                  <span className="text-sm font-bold text-[#635BFF]">100% Tracked</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How SkillSwap Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#635BFF]">
            Simple 3-Step Loop
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
            How SkillSwap Works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
            Every student starts with 10 time-credits. Spend credits to learn from peers, and earn
            credits back by teaching what you know.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: Compass,
              title: 'Discover & Book a Skill',
              description:
                'Browse peer-led 30 or 60-minute sessions across programming, design, AI, and communication. Pick an open slot and book with 1–5 credits.',
            },
            {
              step: '02',
              icon: Clock,
              title: 'Learn 1-on-1 & Rate',
              description:
                'Attend your scheduled session. Need to reschedule? Cancel 2+ hours ahead for a 100% refund, or rate completed sessions to guide others.',
            },
            {
              step: '03',
              icon: Award,
              title: 'Teach & Earn Credits',
              description:
                'Publish your own skill offer in the Mentor Desk. Once a booked session reaches its start time and completes, credits land in your wallet.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E8ECF3] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#635BFF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-sm font-bold text-[#64748B]">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#172033]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Skills */}
      <section
        id="featured-skills"
        className="border-y border-[#E8ECF3] bg-white py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#635BFF]">
                Live Peer Catalog
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
                Featured Skills on Campus
              </h2>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#635BFF] hover:text-[#5249F5]"
            >
              <span>View all {offers.length} skill offers</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredOffers.map((offer) => {
              const mentor = members.find((m) => m.id === offer.mentorId);
              const { averageRating, ratingCount } = getOfferRatingStats(offer);
              const openSlots = getAvailableSlots(offer, sessions).length;

              return (
                <Link
                  key={offer.id}
                  to="/marketplace"
                  className="group flex flex-col justify-between rounded-2xl border border-[#E8ECF3] bg-[#F8FAFC] p-5 transition hover:-translate-y-0.5 hover:border-[#635BFF]/40 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#635BFF] shadow-2xs">
                        {offer.category}
                      </span>
                      <StatusBadge label={offer.level} />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#172033] group-hover:text-[#635BFF]">
                      {offer.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                      {offer.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#E8ECF3] pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar member={mentor} size="xs" />
                        <span className="text-xs font-medium text-[#172033]">
                          {mentor?.name}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-xs font-semibold text-[#172033]">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {ratingCount > 0 ? averageRating : 'New'}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-[#64748B]">
                      <span>{offer.duration} min · {openSlots} open slots</span>
                      <span className="font-bold text-[#635BFF]">
                        {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Platform Statistics */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Active Skill Offers', value: offers.length, icon: BookOpen },
            { label: 'Demo Student Mentors', value: members.length, icon: Users },
            { label: 'Open Slots This Week', value: totalOpenSlots, icon: Clock },
            { label: 'Starting Credits', value: `${APP_CONFIG.STARTING_CREDITS} cr`, icon: Coins },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#635BFF]">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-4 font-display text-2xl font-extrabold text-[#172033]">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-[#64748B]">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Why SkillSwap */}
      <section id="why-skillswap" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E8ECF3] bg-white p-8 sm:p-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#635BFF]">
              Built for Fair Exchange
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
              Why Students Choose SkillSwap
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Ledger-Verified Credits',
                desc: 'Every booking, refund, and mentor earning is recorded in an immutable transaction ledger.',
              },
              {
                icon: Clock,
                title: 'Overlap & Limit Protection',
                desc: 'Automatic checks prevent double-booked time slots, past bookings, and over-committing.',
              },
              {
                icon: Users,
                title: 'Instant Profile Switching',
                desc: 'Test both sides of the marketplace seamlessly by switching between 4 demo members.',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#172033]">{feature.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{feature.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Call-to-action Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#635BFF] to-[#8B5CF6] px-6 py-12 text-center text-white shadow-xl shadow-[#635BFF]/20 sm:px-12">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Ready to Trade Your First Hour?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/85 sm:text-base">
            Jump straight into the interactive dashboard or browse the skill marketplace — no
            sign-up required.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-[#635BFF] shadow-sm transition hover:bg-slate-50"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <span>Open Dashboard</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="border-t border-[#E8ECF3] bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#64748B] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-[#172033]">{APP_CONFIG.APP_NAME}</span>
            <span>·</span>
            <span>{APP_CONFIG.TAGLINE}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Roll Number: {APP_CONFIG.STUDENT_ROLL_NUMBER}</span>
            <Link to="/dashboard" className="font-medium text-[#635BFF] hover:underline">
              Enter App
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
