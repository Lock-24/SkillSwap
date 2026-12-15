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
        className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-modal-title"
      >
        <div className="animate-fade-slide-up max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E8ECF3] bg-white p-6 shadow-2xl">
          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#E8ECF3] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#635BFF]/10 px-2.5 py-1 text-xs font-semibold text-[#635BFF]">
                  {offer.category}
                </span>
                <StatusBadge label={offer.level} />
                {isFullyBooked && <StatusBadge label="Fully Booked" />}
              </div>
              <h2
                id="offer-modal-title"
                className="mt-2.5 font-display text-xl font-bold text-[#172033] sm:text-2xl"
              >
                {offer.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-[#64748B] transition hover:bg-slate-100 hover:text-[#172033]"
              aria-label="Close offer details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Mentor Info & Stats */}
          <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-[#E8ECF3] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Avatar member={mentor} size="md" />
              <div>
                <p className="text-sm font-bold text-[#172033]">{mentor?.name}</p>
                <p className="text-xs text-[#64748B]">{mentor?.role}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#172033]">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <strong>{ratingCount > 0 ? averageRating : 'New'}</strong>
                <span className="text-[#64748B]">({ratingCount} ratings)</span>
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-[#64748B]" />
                {offer.duration} min
              </span>
              <span className="flex items-center gap-1 font-bold text-[#635BFF]">
                <Coins className="h-4 w-4" />
                {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="mt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              What You Will Learn
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#172033]">{offer.description}</p>
          </div>

          {/* Self-Booking Warning */}
          {isOwnOffer && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
              <span>You cannot book your own skill offer.</span>
            </div>
          )}

          {/* Available Time Slots */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Available Time Slots ({availableSlots.length})
              </h3>
              <span className="text-xs text-[#64748B]">
                Your balance: <strong className="text-[#172033]">{currentBalance} credits</strong>
              </span>
            </div>

            {isFullyBooked ? (
              <div className="mt-3 rounded-2xl border border-dashed border-[#E8ECF3] bg-[#F8FAFC] p-6 text-center">
                <p className="text-sm font-semibold text-[#172033]">Fully Booked</p>
                <p className="mt-1 text-xs text-[#64748B]">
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
                      className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                        isSelected
                          ? 'border-[#635BFF] bg-[#635BFF]/8 ring-2 ring-[#635BFF]/20'
                          : 'border-[#E8ECF3] bg-white hover:border-[#635BFF]/40'
                      }`}
                    >
                      <div>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#172033]">
                          <Calendar className="h-3.5 w-3.5 text-[#635BFF]" />
                          {formatDate(slot.startTime)}
                        </p>
                        <p className="mt-1 text-xs text-[#64748B]">
                          {formatTimeRange(slot.startTime, slot.endTime)}
                        </p>
                      </div>
                      {isSelected && <CheckCircle2 className="h-4.5 w-4.5 text-[#635BFF]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Inline validation notice if any */}
          {!isOwnOffer && selectedSlot && !preCheck.valid && preCheck.message && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{preCheck.message}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#E8ECF3] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E8ECF3] bg-white px-5 py-2.5 text-sm font-medium text-[#172033] transition hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              disabled={isFullyBooked || isOwnOffer || !selectedSlot}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#5249F5] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <span>
                {isFullyBooked
                  ? 'Fully Booked'
                  : isOwnOffer
                  ? 'Cannot Book Own Offer'
                  : `Book Session (${offer.creditCost} cr)`}
              </span>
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
          <div className="rounded-xl border border-[#E8ECF3] bg-[#F8FAFC] p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Date</span>
              <span className="font-semibold text-[#172033]">
                {formatDate(selectedSlot.startTime)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Time</span>
              <span className="font-semibold text-[#172033]">
                {formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Cost</span>
              <span className="font-bold text-[#635BFF]">
                {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E8ECF3] pt-1.5">
              <span className="text-[#64748B]">Balance After Booking</span>
              <span className="font-semibold text-[#172033]">
                {currentBalance - offer.creditCost} credits
              </span>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}
