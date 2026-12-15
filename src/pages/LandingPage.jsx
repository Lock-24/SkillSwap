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
import { ThemeToggle } from '../components/common/ThemeToggle';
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
    <div className="min-h-screen bg-transparent text-[var(--text-primary)]">
      {/* A. Navigation Bar */}
      <header
        className="sticky top-0 z-40 border-b border-[var(--border-primary)] backdrop-blur-md transition-colors duration-300"
        style={{ backgroundColor: 'var(--topbar-bg)' }}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <Star className="h-5 w-5 text-[var(--text-primary)]" strokeWidth={1.75} />
            <span className="text-[18px] font-semibold tracking-tight text-[var(--text-primary)]">
              {APP_CONFIG.APP_NAME}
            </span>
          </Link>

          <nav
            className="hidden items-center gap-8 text-sm font-medium text-[var(--text-secondary)] md:flex"
            aria-label="Landing navigation"
          >
            <Link to="/marketplace" className="transition hover:text-[var(--text-primary)]">
              Explore Skills
            </Link>
            <a href="#how-it-works" className="transition hover:text-[var(--text-primary)]">
              How It Works
            </a>
            <Link to="/mentor-desk" className="transition hover:text-[var(--text-primary)]">
              Become a Mentor
            </Link>
            <a href="#about-us" className="transition hover:text-[var(--text-primary)]">
              About Us
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeToggle />
            <MemberSwitcher />
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
            >
              <span>Explore Marketplace</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <MemberSwitcher />
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="rounded-full border border-[var(--border-primary)] bg-[var(--surface-primary)] p-2 text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div
            className="border-t border-[var(--border-primary)] px-4 py-4 backdrop-blur-md md:hidden"
            style={{ backgroundColor: 'var(--surface-solid)' }}
          >
            <nav className="flex flex-col gap-3 text-sm font-medium text-[var(--text-primary)]">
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
                className="mt-2 inline-flex items-center justify-center rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-medium text-[var(--btn-primary-text)]"
              >
                Open Dashboard
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* B. Hero Section + Interactive Showcase */}
      <section className="mx-auto max-w-[1280px] px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
        <div
          className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-sm"
          style={{ backgroundColor: 'var(--surface-primary)' }}
        >
          <Star className="h-3.5 w-3.5 text-[var(--text-primary)]" strokeWidth={1.75} />
          <span>Built for a Community of Learners</span>
          <span className="opacity-30">|</span>
          <span className="font-semibold text-[var(--text-primary)]">
            Roll No: {APP_CONFIG.STUDENT_ROLL_NUMBER}
          </span>
        </div>

        <h1 className="animate-fade-in-up delay-100 mx-auto mt-8 max-w-4xl text-4xl font-normal leading-[1.1] tracking-tight text-[var(--text-primary)] sm:text-[60px] xl:text-[72px]">
          Teach What You Know.
          <span className="hero-gradient-text mt-1 block">Learn What You Love.</span>
        </h1>

        <p className="animate-fade-in-up delay-200 mx-auto mt-6 max-w-[680px] text-base leading-relaxed text-[var(--text-secondary)] sm:text-[18px]">
          Discover skills, exchange knowledge, and grow together. Share what you know, learn
          something new, and let time credits make every exchange possible.
        </p>

        <div className="animate-fade-in-up delay-300 mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <Link
            to="/marketplace"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-[30px] py-[14px] text-sm font-medium text-[var(--btn-primary-text)] transition hover:scale-[1.01] hover:bg-[var(--btn-primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 sm:w-auto"
          >
            <span>Explore Skills</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex w-full items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--surface-primary)] px-[30px] py-[14px] text-sm font-medium text-[var(--text-primary)] backdrop-blur-sm transition hover:bg-[var(--surface-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 sm:w-auto"
          >
            How It Works
          </a>
        </div>

        {/* 5. Interactive SkillSwap Product Showcase */}
        <div className="animate-fade-in-up delay-400 text-left">
          <LandingShowcase />
        </div>
      </section>

      {/* 6A. Community Trust Section */}
      <RevealSection id="about-us" className="border-y border-[var(--border-primary)] py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Knowledge Grows When It&apos;s Shared.
            </h2>
            <p className="mt-3 text-sm text-[var(--text-secondary)] sm:text-base">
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
                className="rounded-2xl border border-[var(--border-primary)] p-6 text-center backdrop-blur-md"
                style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
              >
                <p className="text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-4xl">
                  {item.value}
                </p>
                <p className="mt-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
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
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              Categories
            </p>
            <h2 className="mt-2 text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Explore What You Can Learn.
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:underline"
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
                className="group rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] text-[var(--text-primary)] transition group-hover:bg-[var(--btn-primary-bg)] group-hover:text-[var(--btn-primary-text)]">
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-[var(--text-primary)]">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </RevealSection>

      {/* 6C. How It Works */}
      <RevealSection id="how-it-works" className="border-y border-[var(--border-primary)] py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Three steps to trade time for knowledge.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-3xl border border-[var(--border-primary)] p-8 backdrop-blur-md"
                style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
              >
                <span className="block text-5xl font-normal tracking-tight text-[var(--text-muted)] opacity-50">
                  {step.number}
                </span>
                <h3 className="mt-6 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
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
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              Featured Marketplace Offers
            </p>
            <h2 className="mt-2 text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Learn directly from your peers.
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:underline"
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
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>{offer.category}</span>
                    <span className="flex items-center gap-1 font-medium text-[var(--text-primary)]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {ratingCount > 0 ? averageRating : 'New'}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-[var(--text-primary)] group-hover:underline">
                    {offer.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--border-primary)] pt-4 text-xs">
                  <div className="flex items-center gap-2">
                    <Avatar member={mentor} size="xs" />
                    <span className="font-medium text-[var(--text-primary)]">{mentor?.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[var(--text-secondary)]">{openSlots} slots</span>
                    <span className="font-semibold text-[var(--accent)]">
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
      <RevealSection className="border-t border-[var(--border-primary)] py-24">
        <div className="mx-auto max-w-[1280px] px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Your Next Skill Starts Here.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--text-secondary)]">
            Join a community where everyone has something to teach and something to learn.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-8 py-3.5 text-sm font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)]"
            >
              <span>Start Exploring</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center rounded-full border border-[var(--border-primary)] bg-[var(--surface-primary)] px-7 py-3.5 text-sm font-medium text-[var(--text-primary)] backdrop-blur-sm transition hover:bg-[var(--surface-hover)]"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* 6F. Footer */}
      <footer
        className="border-t border-[var(--border-primary)] py-12 backdrop-blur-md"
        style={{ backgroundColor: 'var(--topbar-bg)' }}
      >
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <Star className="h-4.5 w-4.5 text-[var(--text-primary)]" strokeWidth={1.75} />
              <span className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                {APP_CONFIG.APP_NAME}
              </span>
            </Link>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{APP_CONFIG.TAGLINE}</p>
          </div>

          <nav className="flex flex-wrap gap-6 text-xs font-medium text-[var(--text-secondary)]">
            <Link to="/marketplace" className="hover:text-[var(--text-primary)]">
              Marketplace
            </Link>
            <a href="#how-it-works" className="hover:text-[var(--text-primary)]">
              How It Works
            </a>
            <Link to="/mentor-desk" className="hover:text-[var(--text-primary)]">
              Mentor Desk
            </Link>
            <Link to="/dashboard" className="hover:text-[var(--text-primary)]">
              Dashboard
            </Link>
          </nav>

          <div className="text-xs text-[var(--text-secondary)] md:text-right">
            <p className="font-medium text-[var(--text-primary)]">Developed by Ankush Kumar</p>
            <p className="mt-0.5">Roll Number: {APP_CONFIG.STUDENT_ROLL_NUMBER}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
