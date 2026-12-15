import { APP_CONFIG, SESSION_STATUS, TRANSACTION_TYPES } from '../config/appConfig';

/**
 * Calculates a member's current credit balance strictly from startingCredits + ledger transactions.
 */
export function getMemberBalance(member, transactions = []) {
  if (!member) return 0;
  const starting = typeof member.startingCredits === 'number'
    ? member.startingCredits
    : APP_CONFIG.STARTING_CREDITS;

  const ledgerSum = transactions
    .filter((tx) => tx.memberId === member.id)
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  return starting + ledgerSum;
}

/**
 * Returns full wallet statistics for a member derived strictly from the ledger.
 */
export function getWalletSummary(member, transactions = []) {
  if (!member) {
    return {
      balance: 0,
      startingCredits: APP_CONFIG.STARTING_CREDITS,
      spent: 0,
      earned: 0,
      refunded: 0,
      totalTransactions: 0,
    };
  }

  const memberTxs = transactions.filter((tx) => tx.memberId === member.id);
  const startingCredits = typeof member.startingCredits === 'number'
    ? member.startingCredits
    : APP_CONFIG.STARTING_CREDITS;

  let spent = 0;
  let earned = 0;
  let refunded = 0;

  for (const tx of memberTxs) {
    if (tx.type === TRANSACTION_TYPES.BOOKING) {
      spent += Math.abs(Number(tx.amount || 0));
    } else if (tx.type === TRANSACTION_TYPES.EARNING) {
      earned += Number(tx.amount || 0);
    } else if (tx.type === TRANSACTION_TYPES.REFUND) {
      refunded += Number(tx.amount || 0);
    }
  }

  return {
    balance: getMemberBalance(member, transactions),
    startingCredits,
    spent,
    earned,
    refunded,
    totalTransactions: memberTxs.length,
  };
}

/**
 * Computes average rating and rating count for an offer.
 */
export function getOfferRatingStats(offer) {
  const ratings = Array.isArray(offer?.ratings) ? offer.ratings : [];
  const ratingCount = ratings.length;
  if (ratingCount === 0) {
    return { averageRating: 0, ratingCount: 0 };
  }
  const sum = ratings.reduce((acc, r) => acc + Number(r.stars || 0), 0);
  return {
    averageRating: Number((sum / ratingCount).toFixed(1)),
    ratingCount,
  };
}

/**
 * Computes Mentor Desk statistics for a specific member.
 */
export function getMentorStats(mentorId, offers = [], sessions = [], transactions = []) {
  const mentorOffers = offers.filter((o) => o.mentorId === mentorId);
  const mentorSessions = sessions.filter((s) => s.mentorId === mentorId);
  const activeTeaching = mentorSessions.filter((s) => s.status === SESSION_STATUS.BOOKED).length;
  const completedTeaching = mentorSessions.filter((s) => s.status === SESSION_STATUS.COMPLETED).length;
  const totalEarned = transactions
    .filter((tx) => tx.memberId === mentorId && tx.type === TRANSACTION_TYPES.EARNING)
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  return {
    totalOffers: mentorOffers.length,
    totalIncomingBookings: mentorSessions.length,
    activeTeachingSessions: activeTeaching,
    completedTeachingSessions: completedTeaching,
    totalCreditsEarned: totalEarned,
  };
}

/**
 * Computes learner statistics for a specific member.
 */
export function getLearnerStats(learnerId, sessions = []) {
  const learnerSessions = sessions.filter((s) => s.learnerId === learnerId);
  const activeBookings = learnerSessions.filter((s) => s.status === SESSION_STATUS.BOOKED).length;
  const completedSessions = learnerSessions.filter((s) => s.status === SESSION_STATUS.COMPLETED).length;
  const cancelledSessions = learnerSessions.filter((s) => s.status === SESSION_STATUS.CANCELLED).length;

  return {
    activeBookings,
    completedSessions,
    cancelledSessions,
    totalLearningSessions: learnerSessions.length,
  };
}

/**
 * Generates a unique booking ID in format SS-YYYY-XXXXXX.
 */
export function generateBookingId(existingSessions = []) {
  const year = new Date().getFullYear();
  const existingIds = new Set(existingSessions.map((s) => s.id));
  let candidate = '';
  do {
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    candidate = `SS-${year}-${randomPart}`;
  } while (existingIds.has(candidate));
  return candidate;
}

/**
 * Generates a unique transaction ID.
 */
export function generateTransactionId(existingTransactions = []) {
  const existingIds = new Set(existingTransactions.map((t) => t.id));
  let candidate = '';
  do {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    candidate = `TX-${ts}-${rand}`;
  } while (existingIds.has(candidate));
  return candidate;
}

/**
 * Generates a unique offer ID.
 */
export function generateOfferId(existingOffers = []) {
  const existingIds = new Set(existingOffers.map((o) => o.id));
  let candidate = '';
  do {
    const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
    candidate = `offer_${rand}`;
  } while (existingIds.has(candidate));
  return candidate;
}
