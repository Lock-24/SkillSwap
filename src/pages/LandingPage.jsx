import {
  ArrowRight,
  Briefcase,
  Code2,
  Menu,
  MessageSquare,
  Music,
  Palette,
  Sigma,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/common/Avatar';
import { LandingShowcase } from '../components/landing/LandingShowcase';
import { MemberSwitcher } from '../components/layout/MemberSwitcher';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { getOfferRatingStats } from '../utils/calculations';
import { getAvailableSlots } from '../utils/dateUtils';

const CATEGORY_CARDS = [
  {
    name: 'Programming',
    icon: Code2,
    description: 'Python, Java, algorithms, and hands-on problem solving.',
  },
  {
    name: 'Artificial Intelligence',
    icon: Sparkles,
    description: 'Machine learning foundations, models, and practical workflows.',
  },
  {
    name: 'Design',
    icon: Palette,
    description: 'Figma systems, brand kits, typography, and visual craft.',
  },
  {
    name: 'Communication',
    icon: MessageSquare,
    description: 'Public speaking, pitching, and confident fluency.',
  },
  {
    name: 'Business',
    icon: Briefcase,
    description: 'Startup validation, digital growth, and product strategy.',
  },
  {
    name: 'Mathematics',
    icon: Sigma,
    description: 'Linear algebra and quantitative intuition for engineering.',
  },
  {
    name: 'Music',
    icon: Music,
    description: 'Acoustic guitar, rhythm fundamentals, and creative practice.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Share Your Skills.',
    description:
      'Publish 30 or 60-minute peer sessions on topics you already know, set a fair cost of 1–5 credits, and open future time slots.',
  },
  {
    number: '02',
    title: 'Learn From Others.',
    description:
      'Browse the marketplace, filter by category or level, and book 1-on-1 sessions using your time credits—never money.',
  },
  {
    number: '03',
    title: 'Earn Time Credits.',
    description:
      'Complete teaching sessions in your Mentor Desk to earn credits into your ledger and reinvest them into learning new skills.',
  },
];

function RevealSection({ children, className = '', id }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`transition-all duration-700 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </section>
  );
}

export function LandingPage() {
  const { offers, members, sessions } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const featuredOffers = offers.slice(0, 6);
  const totalOpenSlots = offers.reduce(
    (sum, offer) => sum + getAvailableSlots(offer, sessions).length,
    0
  );

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* A. Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB]/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <Star className="h-5 w-5 text-[#111111]" strokeWidth={1.75} />
            <span className="text-[18px] font-semibold tracking-tight text-[#111111]">
              {APP_CONFIG.APP_NAME}
            </span>
          </Link>

          <nav
            className="hidden items-center gap-8 text-sm font-medium text-[#6B7280] md:flex"
            aria-label="Landing navigation"
          >
            <Link to="/marketplace" className="transition hover:text-[#111111]">
              Explore Skills
            </Link>
            <a href="#how-it-works" className="transition hover:text-[#111111]">
              How It Works
            </a>
            <Link to="/mentor-desk" className="transition hover:text-[#111111]">
              Become a Mentor
            </Link>
            <a href="#about-us" className="transition hover:text-[#111111]">
              About Us
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <MemberSwitcher />
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#262626] focus:outline-none focus:ring-2 focus:ring-[#111111]/20"
            >
              <span>Explore Marketplace</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <MemberSwitcher />
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="rounded-full border border-[#E5E7EB] p-2 text-[#111111] hover:bg-[#F8F9FB]"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-3 text-sm font-medium text-[#111111]">
              <Link to="/marketplace" onClick={() => setMobileNavOpen(false)}>
                Explore Skills
              </Link>
              <a href="#how-it-works" onClick={() => setMobileNavOpen(false)}>
                How It Works
              </a>
              <Link to="/mentor-desk" onClick={() => setMobileNavOpen(false)}>
                Become a Mentor
              </Link>
              <a href="#about-us" onClick={() => setMobileNavOpen(false)}>
                About Us
              </a>
              <Link
                to="/dashboard"
                onClick={() => setMobileNavOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium text-white"
              >
                Open Dashboard
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* B. Hero Section + Interactive Showcase */}
      <section className="mx-auto max-w-[1280px] px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
        <div className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-1.5 text-xs font-medium text-[#6B7280] shadow-2xs">
          <Star className="h-3.5 w-3.5 text-[#111111]" strokeWidth={1.75} />
          <span>Built for a Community of Learners</span>
          <span className="text-[#E5E7EB]">|</span>
          <span className="font-semibold text-[#111111]">
            Roll No: {APP_CONFIG.STUDENT_ROLL_NUMBER}
          </span>
        </div>

        <h1 className="animate-fade-in-up delay-100 mx-auto mt-8 max-w-4xl text-4xl font-normal leading-[1.1] tracking-tight text-[#111111] sm:text-[60px] xl:text-[72px]">
          Teach What You Know.
          <span className="hero-gradient-text mt-1 block">Learn What You Love.</span>
        </h1>

        <p className="animate-fade-in-up delay-200 mx-auto mt-6 max-w-[680px] text-base leading-relaxed text-[#6B7280] sm:text-[18px]">
          Discover skills, exchange knowledge, and grow together. Share what you know, learn
          something new, and let time credits make every exchange possible.
        </p>

        <div className="animate-fade-in-up delay-300 mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <Link
            to="/marketplace"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-[30px] py-[14px] text-sm font-medium text-white transition hover:scale-[1.01] hover:bg-[#262626] focus:outline-none focus:ring-2 focus:ring-[#111111]/20 sm:w-auto"
          >
            <span>Explore Skills</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex w-full items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-[30px] py-[14px] text-sm font-medium text-[#111111] transition hover:bg-[#F8F9FB] focus:outline-none focus:ring-2 focus:ring-[#111111]/15 sm:w-auto"
          >
            How It Works
          </a>
        </div>

        {/* 5. Interactive SkillSwap Product Showcase */}
        <div className="animate-fade-in-up delay-400">
          <LandingShowcase />
        </div>
      </section>

      {/* 6A. Community Trust Section */}
      <RevealSection id="about-us" className="border-y border-[#E5E7EB] bg-[#F8F9FB] py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-normal tracking-tight text-[#111111] sm:text-4xl">
              Knowledge Grows When It&apos;s Shared.
            </h2>
            <p className="mt-3 text-sm text-[#6B7280] sm:text-base">
              Live figures from the current SkillSwap workspace.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[
              { label: 'Skills Offered', value: offers.length },
              { label: 'Booked & Completed Sessions', value: sessions.length },
              { label: 'Active Mentors', value: members.length },
              { label: 'Open Slots This Week', value: totalOpenSlots },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center"
              >
                <p className="text-3xl font-normal tracking-tight text-[#111111] sm:text-4xl">
                  {item.value}
                </p>
                <p className="mt-2 text-xs font-medium uppercase tracking-wider text-[#6B7280]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 6B. Skill Categories */}
      <RevealSection className="mx-auto max-w-[1280px] px-4 py-24 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
              Categories
            </p>
            <h2 className="mt-2 text-3xl font-normal tracking-tight text-[#111111] sm:text-4xl">
              Explore What You Can Learn.
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111111] hover:underline"
          >
            <span>Browse all categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/marketplace?category=${encodeURIComponent(cat.name)}`}
                className="group rounded-2xl border border-[#E5E7EB] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#111111]/30 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] text-[#111111] transition group-hover:bg-[#111111] group-hover:text-white">
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-[#111111]">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </RevealSection>

      {/* 6C. How It Works */}
      <RevealSection id="how-it-works" className="border-y border-[#E5E7EB] bg-[#F8F9FB] py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-normal tracking-tight text-[#111111] sm:text-4xl">
              Three steps to trade time for knowledge.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-3xl border border-[#E5E7EB] bg-white p-8"
              >
                <span className="block text-5xl font-normal tracking-tight text-[#E5E7EB]">
                  {step.number}
                </span>
                <h3 className="mt-6 text-xl font-semibold tracking-tight text-[#111111]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#6B7280]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 6D. Featured Skills */}
      <RevealSection className="mx-auto max-w-[1280px] px-4 py-24 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
              Featured Marketplace Offers
            </p>
            <h2 className="mt-2 text-3xl font-normal tracking-tight text-[#111111] sm:text-4xl">
              Learn directly from your peers.
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111111] hover:underline"
          >
            <span>View all {offers.length} offers</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredOffers.map((offer) => {
            const mentor = members.find((m) => m.id === offer.mentorId);
            const { averageRating, ratingCount } = getOfferRatingStats(offer);
            const openSlots = getAvailableSlots(offer, sessions).length;

            return (
              <Link
                key={offer.id}
                to="/marketplace"
                className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#111111]/30 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#6B7280]">
                    <span>{offer.category}</span>
                    <span className="flex items-center gap-1 font-medium text-[#111111]">
                      <Star className="h-3.5 w-3.5 fill-[#111111] text-[#111111]" />
                      {ratingCount > 0 ? averageRating : 'New'}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-[#111111] group-hover:underline">
                    {offer.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6B7280]">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs">
                  <div className="flex items-center gap-2">
                    <Avatar member={mentor} size="xs" />
                    <span className="font-medium text-[#111111]">{mentor?.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[#6B7280]">{openSlots} slots</span>
                    <span className="font-semibold text-[#6D28D9]">
                      {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </RevealSection>

      {/* 6E. Final CTA */}
      <RevealSection className="border-t border-[#E5E7EB] bg-[#F8F9FB] py-24">
        <div className="mx-auto max-w-[1280px] px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-normal tracking-tight text-[#111111] sm:text-5xl">
            Your Next Skill Starts Here.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#6B7280]">
            Join a community where everyone has something to teach and something to learn.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-8 py-3.5 text-sm font-medium text-white transition hover:bg-[#262626]"
            >
              <span>Start Exploring</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center rounded-full border border-[#E5E7EB] bg-white px-7 py-3.5 text-sm font-medium text-[#111111] transition hover:bg-[#F5F6F8]"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* 6F. Footer */}
      <footer className="border-t border-[#E5E7EB] bg-white py-12">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <Star className="h-4.5 w-4.5 text-[#111111]" strokeWidth={1.75} />
              <span className="text-base font-semibold tracking-tight text-[#111111]">
                {APP_CONFIG.APP_NAME}
              </span>
            </Link>
            <p className="mt-2 text-xs text-[#6B7280]">{APP_CONFIG.TAGLINE}</p>
          </div>

          <nav className="flex flex-wrap gap-6 text-xs font-medium text-[#6B7280]">
            <Link to="/marketplace" className="hover:text-[#111111]">
              Marketplace
            </Link>
            <a href="#how-it-works" className="hover:text-[#111111]">
              How It Works
            </a>
            <Link to="/mentor-desk" className="hover:text-[#111111]">
              Mentor Desk
            </Link>
            <Link to="/dashboard" className="hover:text-[#111111]">
              Dashboard
            </Link>
          </nav>

          <div className="text-xs text-[#6B7280] md:text-right">
            <p className="font-medium text-[#111111]">Developed by Ankush Kumar</p>
            <p className="mt-0.5">Roll Number: {APP_CONFIG.STUDENT_ROLL_NUMBER}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
