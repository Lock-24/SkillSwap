import { SESSION_STATUS, TRANSACTION_TYPES } from '../config/appConfig';
import { calculateRefund, canCompleteSession } from '../utils/dateUtils';
import { createTransaction } from './walletService';

/**
 * Cancels a Booked session for a learner and processes the exact refund into the ledger.
 */
export function cancelSession(state, { sessionId, learnerId, referenceTime = new Date() }) {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return { success: false, message: 'Session not found.', nextState: state };
  }
  if (session.learnerId !== learnerId) {
    return { success: false, message: 'You can only cancel your own bookings.', nextState: state };
  }
  if (session.status !== SESSION_STATUS.BOOKED) {
    return {
      success: false,
      message: `Cannot cancel a session that is already ${session.status}.`,
      nextState: state,
    };
  }

  const refundInfo = calculateRefund(session.credits, session.startTime, referenceTime);
  const offer = state.offers.find((o) => o.id === session.offerId);
  const title = offer ? offer.title : 'Skill session';

  const updatedSessions = state.sessions.map((s) =>
    s.id === sessionId
      ? {
          ...s,
          status: SESSION_STATUS.CANCELLED,
          refundAmount: refundInfo.amount,
          cancelledAt: referenceTime.toISOString(),
        }
      : s
  );

  const refundTx = createTransaction(
    {
      memberId: learnerId,
      bookingId: session.id,
      type: TRANSACTION_TYPES.REFUND,
      amount: refundInfo.amount,
      description: `${title} cancellation refund (${refundInfo.percentage}%)`,
    },
    state.transactions
  );

  const nextState = {
    ...state,
    sessions: updatedSessions,
    transactions: [refundTx, ...state.transactions],
  };

  return {
    success: true,
    message: `Session cancelled. ${refundInfo.amount} ${
      refundInfo.amount === 1 ? 'credit' : 'credits'
    } refunded (${refundInfo.percentage}%).`,
    refundInfo,
    nextState,
  };
}

/**
 * Marks a session Completed by its mentor (only at or after start time) and credits the mentor.
 */
export function completeSession(state, { sessionId, mentorId, referenceTime = new Date() }) {
  const session = state.sessions.find((s) => s.id === sessionId);
  const check = canCompleteSession(session, mentorId, referenceTime);
  if (!check.allowed) {
    return { success: false, message: check.reason, nextState: state };
  }

  // Guard against duplicate earning transactions for the same booking
  const alreadyCredited = state.transactions.some(
    (tx) => tx.bookingId === session.id && tx.type === TRANSACTION_TYPES.EARNING
  );
  if (alreadyCredited) {
    return {
      success: false,
      message: 'Completion reward has already been credited for this session.',
      nextState: state,
    };
  }

  const offer = state.offers.find((o) => o.id === session.offerId);
  const title = offer ? offer.title : 'Skill session';

  const updatedSessions = state.sessions.map((s) =>
    s.id === sessionId
      ? {
          ...s,
          status: SESSION_STATUS.COMPLETED,
          completedAt: referenceTime.toISOString(),
        }
      : s
  );

  const earningTx = createTransaction(
    {
      memberId: mentorId,
      bookingId: session.id,
      type: TRANSACTION_TYPES.EARNING,
      amount: session.credits,
      description: `Earned from teaching ${title}`,
    },
    state.transactions
  );

  const nextState = {
    ...state,
    sessions: updatedSessions,
    transactions: [earningTx, ...state.transactions],
  };

  return {
    success: true,
    message: `Session completed! You earned ${session.credits} ${
      session.credits === 1 ? 'credit' : 'credits'
    }.`,
    nextState,
  };
}

/**
 * Submits a 1–5 star rating for a Completed session (one rating per session).
 */
export function rateSession(state, { sessionId, raterId, stars }) {
  const numericStars = Number(stars);
  if (!Number.isInteger(numericStars) || numericStars < 1 || numericStars > 5) {
    return { success: false, message: 'Please select a rating between 1 and 5 stars.', nextState: state };
  }

  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return { success: false, message: 'Session not found.', nextState: state };
  }
  if (session.learnerId !== raterId) {
    return { success: false, message: 'Only the learner can rate this session.', nextState: state };
  }
  if (session.status !== SESSION_STATUS.COMPLETED) {
    return { success: false, message: 'You can only rate completed sessions.', nextState: state };
  }
  if (session.rating !== null && session.rating !== undefined) {
    return { success: false, message: 'You have already rated this session.', nextState: state };
  }

  const nowIso = new Date().toISOString();

  const updatedSessions = state.sessions.map((s) =>
    s.id === sessionId ? { ...s, rating: numericStars, ratedAt: nowIso } : s
  );

  const updatedOffers = state.offers.map((offer) => {
    if (offer.id !== session.offerId) return offer;
    const existingRatings = Array.isArray(offer.ratings) ? offer.ratings : [];
    if (existingRatings.some((r) => r.sessionId === sessionId)) {
      return offer;
    }
    return {
      ...offer,
      ratings: [
        ...existingRatings,
        { sessionId, raterId, stars: numericStars, createdAt: nowIso },
      ],
    };
  });

  const nextState = {
    ...state,
    sessions: updatedSessions,
    offers: updatedOffers,
  };

  return {
    success: true,
    message: `Thank you! Your ${numericStars}-star rating has been recorded.`,
    nextState,
  };
}
