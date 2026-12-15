import { APP_CONFIG, SESSION_STATUS, TRANSACTION_TYPES } from '../config/appConfig';
import { generateBookingId, getMemberBalance } from '../utils/calculations';
import {
  formatTimeRange,
  hasOverlappingSession,
  isPastSlot,
  isSlotOccupied,
} from '../utils/dateUtils';
import { createTransaction } from './walletService';

/**
 * Validates all 6 mandatory booking rules before any state mutation occurs.
 */
export function validateBooking({ state, offerId, slotId, learnerId, referenceTime = new Date() }) {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { valid: false, message: 'Selected learner account was not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { valid: false, message: 'Skill offer not found.' };
  }

  if (
    offer.creditCost < APP_CONFIG.MIN_CREDIT_COST ||
    offer.creditCost > APP_CONFIG.MAX_CREDIT_COST
  ) {
    return { valid: false, message: 'Offer credit cost is outside the valid 1–5 credit range.' };
  }

  // Validation 6: Self-Booking
  if (offer.mentorId === learnerId) {
    return { valid: false, message: 'You cannot book your own skill offer.' };
  }

  const slot = (offer.slots || []).find((s) => s.id === slotId);
  if (!slot) {
    return { valid: false, message: 'Selected time slot was not found.' };
  }

  // Validation 3: Past Slot
  if (isPastSlot(slot, referenceTime)) {
    return { valid: false, message: 'This session has already started or its time has passed.' };
  }

  // Validation 2: Slot Already Taken
  if (isSlotOccupied(slot.id, state.sessions)) {
    return {
      valid: false,
      message: 'This time slot is no longer available. Please choose another slot.',
    };
  }

  // Validation 4: Maximum 3 Active Bookings
  const activeBookingsCount = state.sessions.filter(
    (s) => s.learnerId === learnerId && s.status === SESSION_STATUS.BOOKED
  ).length;
  if (activeBookingsCount >= APP_CONFIG.MAX_ACTIVE_BOOKINGS) {
    return {
      valid: false,
      message: 'You have reached the maximum limit of 3 active bookings.',
    };
  }

  // Validation 5: Overlapping Sessions
  const overlapping = hasOverlappingSession(
    slot.startTime,
    slot.endTime,
    state.sessions,
    learnerId
  );
  if (overlapping) {
    const overlappingOffer = state.offers.find((o) => o.id === overlapping.offerId);
    const title = overlappingOffer ? overlappingOffer.title : 'another session';
    return {
      valid: false,
      message: `This slot overlaps with your existing booking (${title}, ${formatTimeRange(
        overlapping.startTime,
        overlapping.endTime
      )}).`,
    };
  }

  // Validation 1: Insufficient Credits
  const balance = getMemberBalance(learner, state.transactions);
  if (balance < offer.creditCost) {
    return {
      valid: false,
      message: `Insufficient credits. You need ${offer.creditCost} credits, but your balance is ${balance}.`,
    };
  }

  return { valid: true, message: '', learner, offer, slot };
}

/**
 * Atomically validates and executes a session booking.
 * Deducts credits from learner via ledger, creates session, and leaves mentor credits unchanged until completion.
 */
export function bookSession(state, { offerId, slotId, learnerId, referenceTime = new Date() }) {
  const validation = validateBooking({ state, offerId, slotId, learnerId, referenceTime });
  if (!validation.valid) {
    return { success: false, message: validation.message, nextState: state, booking: null };
  }

  const { offer, slot } = validation;
  const bookingId = generateBookingId(state.sessions);
  const nowIso = referenceTime.toISOString();

  const newSession = {
    id: bookingId,
    offerId: offer.id,
    learnerId,
    mentorId: offer.mentorId,
    slotId: slot.id,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: offer.duration,
    credits: offer.creditCost,
    status: SESSION_STATUS.BOOKED,
    rating: null,
    createdAt: nowIso,
  };

  const bookingTx = createTransaction(
    {
      memberId: learnerId,
      bookingId,
      type: TRANSACTION_TYPES.BOOKING,
      amount: -offer.creditCost,
      description: `${offer.title} session booking`,
    },
    state.transactions
  );

  const nextState = {
    ...state,
    sessions: [newSession, ...state.sessions],
    transactions: [bookingTx, ...state.transactions],
  };

  return {
    success: true,
    message: `Session booked! Booking ID: ${bookingId}`,
    nextState,
    booking: newSession,
  };
}
