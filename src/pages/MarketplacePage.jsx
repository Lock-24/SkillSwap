import {
  Clock,
  Coins,
  FilterX,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { useMemo, useState } from 'react';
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

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('highest-rated');
  const [activeOfferId, setActiveOfferId] = useState(null);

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
      return ratingB - ratingA; // highest-rated default
    });
  }, [offers, members, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const activeOffer = useMemo(
    () => offers.find((o) => o.id === activeOfferId) || null,
    [offers, activeOfferId]
  );

  return (
    <div className="space-y-6">
      {/* Search, Filters & Sort Bar */}
      <div className="rounded-2xl border border-[#E8ECF3] bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              aria-label="Search skills or mentors"
              className="w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#172033] placeholder-[#64748B] transition focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
            />
          </div>

          {/* Category Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#172033] transition focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              aria-label="Filter by skill level"
              className="w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#172033] transition focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort skill offers"
              className="w-full rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#172033] transition focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
            >
              <option value="highest-rated">Highest Rated</option>
              <option value="rating-asc">Lowest Rated</option>
              <option value="cost-asc">Lowest Cost</option>
              <option value="cost-desc">Highest Cost</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Showing <strong className="text-[#172033]">{filteredOffers.length}</strong> of{' '}
            {offers.length} skill offers
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#635BFF] hover:underline"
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
              className="rounded-xl bg-[#635BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5249F5]"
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
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#E8ECF3] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#635BFF]/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#635BFF]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#635BFF]/10 px-2.5 py-1 text-xs font-semibold text-[#635BFF]">
                      {offer.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge label={offer.level} />
                      {isFullyBooked && <StatusBadge label="Fully Booked" />}
                    </div>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold text-[#172033] group-hover:text-[#635BFF]">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E8ECF3] pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Avatar member={mentor} size="sm" />
                      <div>
                        <p className="text-xs font-semibold text-[#172033]">
                          {mentor?.name}
                          {isOwnOffer && (
                            <span className="ml-1.5 text-[10px] font-semibold text-[#635BFF]">
                              (You)
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {openSlots} {openSlots === 1 ? 'open slot' : 'open slots'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-semibold text-[#172033]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{ratingCount > 0 ? averageRating : 'New'}</span>
                      {ratingCount > 0 && (
                        <span className="text-[#64748B]">({ratingCount})</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-[#64748B]">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {offer.duration} min
                      </span>
                      <span className="flex items-center gap-1 font-bold text-[#172033]">
                        <Coins className="h-3.5 w-3.5 text-[#635BFF]" />
                        {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>

                    <span className="rounded-xl bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#635BFF] transition group-hover:bg-[#635BFF] group-hover:text-white">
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
