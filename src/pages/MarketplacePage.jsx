import {
  Clock,
  Coins,
  FilterX,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Avatar } from '../components/common/Avatar';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { OfferDetailsModal } from '../components/marketplace/OfferDetailsModal';
import { CATEGORIES, SKILL_LEVELS } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { getOfferRatingStats } from '../utils/calculations';
import { getAvailableSlots } from '../utils/dateUtils';

export function MarketplacePage() {
  const { offers, members, sessions, currentMember } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category');
  const validInitialCat = initialCat && CATEGORIES.includes(initialCat) ? initialCat : 'All';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(validInitialCat);
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('highest-rated');
  const [activeOfferId, setActiveOfferId] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All' ||
    sortBy !== 'highest-rated';

  function clearAllFilters() {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('highest-rated');
    if (searchParams.has('category')) {
      setSearchParams({});
    }
  }

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = offers.filter((offer) => {
      const mentor = members.find((m) => m.id === offer.mentorId);
      const matchesSearch =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        (mentor && mentor.name.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === 'All' || offer.category === selectedCategory;

      const matchesLevel =
        selectedLevel === 'All' || offer.level === selectedLevel;

      return matchesSearch && matchesCategory && matchesLevel;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
      const ratingA = getOfferRatingStats(a).averageRating;
      const ratingB = getOfferRatingStats(b).averageRating;
      if (sortBy === 'rating-asc') return ratingA - ratingB;
      return ratingB - ratingA;
    });
  }, [offers, members, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const activeOffer = useMemo(
    () => offers.find((o) => o.id === activeOfferId) || null,
    [offers, activeOfferId]
  );

  return (
    <div className="space-y-6">
      {/* Compact Filter Bar */}
      <div
        className="rounded-2xl border border-[var(--border-primary)] p-4 backdrop-blur-md sm:p-5"
        style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
      >
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              aria-label="Search skills or mentors"
              className="w-full rounded-full border border-[var(--border-primary)] bg-[var(--input-bg)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                if (searchParams.has('category')) setSearchParams({});
              }}
              aria-label="Filter by category"
              className="w-full rounded-full border border-[var(--border-primary)] bg-[var(--input-bg)] px-4 py-2.5 text-sm text-[var(--text-primary)] transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              aria-label="Filter by skill level"
              className="w-full rounded-full border border-[var(--border-primary)] bg-[var(--input-bg)] px-4 py-2.5 text-sm text-[var(--text-primary)] transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort skill offers"
              className="w-full rounded-full border border-[var(--border-primary)] bg-[var(--input-bg)] px-4 py-2.5 text-sm text-[var(--text-primary)] transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
            >
              <option value="highest-rated">Highest Rated</option>
              <option value="rating-asc">Lowest Rated</option>
              <option value="cost-asc">Lowest Cost</option>
              <option value="cost-desc">Highest Cost</option>
            </select>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Showing <strong className="text-[var(--text-primary)]">{filteredOffers.length}</strong> of{' '}
            {offers.length} skill offers
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
            >
              <FilterX className="h-3.5 w-3.5" />
              <span>Clear all filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching skills found"
          description="Try adjusting your search keywords, category, or skill level filters."
          action={
            <button
              type="button"
              onClick={clearAllFilters}
              className="rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-medium text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOffers.map((offer) => {
            const mentor = members.find((m) => m.id === offer.mentorId);
            const openSlots = getAvailableSlots(offer, sessions).length;
            const isFullyBooked = openSlots === 0;
            const isOwnOffer = offer.mentorId === currentMember.id;
            const { averageRating, ratingCount } = getOfferRatingStats(offer);

            return (
              <div
                key={offer.id}
                onClick={() => setActiveOfferId(offer.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveOfferId(offer.id);
                  }
                }}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--border-primary)] p-6 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
                style={{ backgroundColor: 'var(--surface-primary)', boxShadow: 'var(--shadow-card)' }}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      {offer.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge label={offer.level} />
                      {isFullyBooked && <StatusBadge label="Fully Booked" />}
                    </div>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-[var(--text-primary)] group-hover:underline">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-[var(--border-primary)] pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Avatar member={mentor} size="sm" />
                      <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {mentor?.name}
                          {isOwnOffer && (
                            <span className="ml-1.5 text-[10px] font-medium text-[var(--accent)]">
                              (You)
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {openSlots} {openSlots === 1 ? 'open slot' : 'open slots'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-medium text-[var(--text-primary)]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{ratingCount > 0 ? averageRating : 'New'}</span>
                      {ratingCount > 0 && (
                        <span className="text-[var(--text-secondary)]">({ratingCount})</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {offer.duration} min
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-[var(--accent)]">
                        <Coins className="h-3.5 w-3.5" />
                        {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>

                    <span className="rounded-full border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition group-hover:border-transparent group-hover:bg-[var(--btn-primary-bg)] group-hover:text-[var(--btn-primary-text)]">
                      {isFullyBooked ? 'View Slots' : 'View & Book'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <OfferDetailsModal
        offer={activeOffer}
        onClose={() => setActiveOfferId(null)}
      />
    </div>
  );
}
