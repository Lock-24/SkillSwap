import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Star,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { validateBooking } from '../../services/bookingService';
import { getOfferRatingStats } from '../../utils/calculations';
import { formatDate, formatTimeRange, getAvailableSlots } from '../../utils/dateUtils';
import { Avatar } from '../common/Avatar';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { StatusBadge } from '../common/StatusBadge';

export function OfferDetailsModal({ offer, onClose }) {
  const { state, members, sessions, currentMember, currentBalance, bookSession } = useApp();
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const mentor = members.find((m) => m.id === offer?.mentorId);
  const availableSlots = offer ? getAvailableSlots(offer, sessions) : [];
  const isOwnOffer = offer?.mentorId === currentMember.id;
  const isFullyBooked = availableSlots.length === 0;
  const { averageRating, ratingCount } = getOfferRatingStats(offer);

  if (!offer) return null;

  const effectiveSlotId = availableSlots.some((s) => s.id === selectedSlotId)
    ? selectedSlotId
    : availableSlots[0]?.id || '';
  const selectedSlot = availableSlots.find((s) => s.id === effectiveSlotId) || null;

  const preCheck = selectedSlot
    ? validateBooking({
        state,
        offerId: offer.id,
        slotId: selectedSlot.id,
        learnerId: currentMember.id,
      })
    : { valid: false, message: '' };

  function handleConfirmBooking() {
    if (!selectedSlot) return;
    const result = bookSession({ offerId: offer.id, slotId: selectedSlot.id });
    setConfirmOpen(false);
    if (result.success) {
      onClose();
    }
  }

  return (
    <>
      <div
        className="animate-fade-in-overlay fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-modal-title"
      >
        <div className="animate-scale-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border-primary)] bg-[var(--surface-solid)] p-6 text-[var(--text-primary)] shadow-2xl sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-primary)] pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {offer.category}
                </span>
                <StatusBadge label={offer.level} />
                {isFullyBooked && <StatusBadge label="Fully Booked" />}
              </div>
              <h2
                id="offer-modal-title"
                className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)]"
              >
                {offer.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              aria-label="Close offer details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Mentor Info */}
          <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Avatar member={mentor} size="md" />
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{mentor?.name}</p>
                <p className="text-xs text-[var(--text-secondary)]">{mentor?.role}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--text-primary)]">
              <span className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <strong>{ratingCount > 0 ? averageRating : 'New'}</strong>
                <span className="text-[var(--text-secondary)]">({ratingCount} ratings)</span>
              </span>
              <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                <Clock className="h-3.5 w-3.5" />
                {offer.duration} min
              </span>
              <span className="flex items-center gap-1 font-semibold text-[var(--accent)]">
                <Coins className="h-3.5 w-3.5" />
                {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="mt-5">
            <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              What You Will Learn
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
              {offer.description}
            </p>
          </div>

          {isOwnOffer && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-500">
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
              <span>You cannot book your own skill offer.</span>
            </div>
          )}

          {/* Slots */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                Available Time Slots ({availableSlots.length})
              </h3>
              <span className="text-xs text-[var(--text-secondary)]">
                Your balance:{' '}
                <strong className="text-[var(--text-primary)]">{currentBalance} credits</strong>
              </span>
            </div>

            {isFullyBooked ? (
              <div className="mt-3 rounded-2xl border border-dashed border-[var(--border-primary)] bg-[var(--surface-secondary)] p-6 text-center">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Fully Booked</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  All upcoming slots for this skill are currently occupied or have passed.
                </p>
              </div>
            ) : (
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {availableSlots.map((slot) => {
                  const isSelected = slot.id === effectiveSlotId;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-primary)] bg-[var(--surface-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                          <Calendar className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                          {formatDate(slot.startTime)}
                        </p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">
                          {formatTimeRange(slot.startTime, slot.endTime)}
                        </p>
                      </div>
                      {isSelected && <CheckCircle2 className="h-4.5 w-4.5 text-[var(--accent)]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {!isOwnOffer && selectedSlot && !preCheck.valid && preCheck.message && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-500">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{preCheck.message}</span>
            </div>
          )}

          {/* Footer */}
          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[var(--border-primary)] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[var(--border-primary)] bg-[var(--surface-secondary)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
            >
              Close
            </button>
            <button
              type="button"
              disabled={isFullyBooked || isOwnOffer || !selectedSlot}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center justify-center rounded-full bg-[var(--btn-primary-bg)] px-6 py-2.5 text-sm font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isFullyBooked
                ? 'Fully Booked'
                : isOwnOffer
                ? 'Cannot Book Own Offer'
                : `Book Session (${offer.creditCost} cr)`}
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Session Booking"
        description={`You are booking "${offer.title}" with ${mentor?.name}.`}
        confirmLabel={`Confirm & Spend ${offer.creditCost} ${
          offer.creditCost === 1 ? 'Credit' : 'Credits'
        }`}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmBooking}
      >
        {selectedSlot && (
          <div className="space-y-1.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Date</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {formatDate(selectedSlot.startTime)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Time</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Cost</span>
              <span className="font-semibold text-[var(--accent)]">
                {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--border-primary)] pt-1.5">
              <span className="text-[var(--text-secondary)]">Balance After Booking</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {currentBalance - offer.creditCost} credits
              </span>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}
