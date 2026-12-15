import { APP_CONFIG, SESSION_STATUS } from '../config/appConfig';

/**
 * Checks if a slot's start time is in the past or has already started.
 */
export function isPastSlot(slotOrStartTime, referenceTime = new Date()) {
  const startIso = typeof slotOrStartTime === 'string' ? slotOrStartTime : slotOrStartTime?.startTime;
  if (!startIso) return true;
  const startMs = new Date(startIso).getTime();
  if (Number.isNaN(startMs)) return true;
  return startMs <= referenceTime.getTime();
}

/**
 * Returns slots for an offer that are in the future and not occupied by a Booked or Completed session.
 * Cancelled sessions release the slot back to availability.
 */
export function getAvailableSlots(offer, sessions = [], referenceTime = new Date()) {
  if (!offer || !Array.isArray(offer.slots)) return [];

  const occupiedSlotIds = new Set(
    sessions
      .filter(
        (s) =>
          s.offerId === offer.id &&
          (s.status === SESSION_STATUS.BOOKED || s.status === SESSION_STATUS.COMPLETED)
      )
      .map((s) => s.slotId)
  );

  return offer.slots
    .filter((slot) => !isPastSlot(slot, referenceTime) && !occupiedSlotIds.has(slot.id))
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

/**
 * Checks if a specific slot is occupied by a Booked or Completed session.
 */
export function isSlotOccupied(slotId, sessions = []) {
  return sessions.some(
    (s) =>
      s.slotId === slotId &&
      (s.status === SESSION_STATUS.BOOKED || s.status === SESSION_STATUS.COMPLETED)
  );
}

/**
 * Calculates remaining time until a session starts.
 */
export function getRemainingTime(startTime, referenceTime = new Date()) {
  const startMs = new Date(startTime).getTime();
  const diffMs = startMs - referenceTime.getTime();
  const isPast = diffMs <= 0;
  const absMs = Math.abs(diffMs);
  const totalMinutes = Math.floor(absMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  let formatted = '';
  if (isPast) {
    formatted = 'Started';
  } else if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    formatted = remHours > 0 ? `${days}d ${remHours}h left` : `${days}d left`;
  } else if (hours > 0) {
    formatted = `${hours}h ${minutes}m left`;
  } else {
    formatted = `${minutes}m left`;
  }

  return {
    ms: diffMs,
    hours: diffMs / (1000 * 60 * 60),
    minutes: diffMs / (1000 * 60),
    isPast,
    formatted,
  };
}

/**
 * Calculates refund amount based on exact SkillSwap rules:
 * - >= 2 hours before start: 100% of original cost
 * - < 2 hours before start: Math.floor(originalCost * 0.5)
 */
export function calculateRefund(originalCost, startTime, referenceTime = new Date()) {
  const { ms } = getRemainingTime(startTime, referenceTime);
  const twoHoursMs = APP_CONFIG.FULL_REFUND_WINDOW_HOURS * 60 * 60 * 1000;

  if (ms >= twoHoursMs) {
    return {
      amount: originalCost,
      isFullRefund: true,
      percentage: 100,
      reason: 'Cancelled at least 2 hours before session start (100% refund)',
    };
  }

  const partial = Math.floor(originalCost * 0.5);
  return {
    amount: partial,
    isFullRefund: false,
    percentage: 50,
    reason: 'Cancelled less than 2 hours before session start (50% refund rounded down)',
  };
}

/**
 * Checks if a proposed [newStart, newEnd] interval overlaps with any Booked session for the learner.
 * Uses strict interval-overlap logic: newStart < existingEnd && newEnd > existingStart.
 */
export function hasOverlappingSession(newStartIso, newEndIso, existingSessions = [], learnerId) {
  const newStart = new Date(newStartIso).getTime();
  const newEnd = new Date(newEndIso).getTime();

  return existingSessions.find((session) => {
    if (session.learnerId !== learnerId || session.status !== SESSION_STATUS.BOOKED) {
      return false;
    }
    const existingStart = new Date(session.startTime).getTime();
    const existingEnd = new Date(session.endTime).getTime();
    return newStart < existingEnd && newEnd > existingStart;
  }) || null;
}

/**
 * Checks if a mentor can mark a session as Completed.
 * Must belong to mentor, be Booked, and current time >= session startTime.
 */
export function canCompleteSession(session, mentorId, referenceTime = new Date()) {
  if (!session || session.mentorId !== mentorId) {
    return { allowed: false, reason: 'You are not the mentor for this session.' };
  }
  if (session.status === SESSION_STATUS.CANCELLED) {
    return { allowed: false, reason: 'Cancelled sessions cannot be completed.' };
  }
  if (session.status === SESSION_STATUS.COMPLETED) {
    return { allowed: false, reason: 'This session has already been completed.' };
  }
  if (session.status !== SESSION_STATUS.BOOKED) {
    return { allowed: false, reason: 'Only booked sessions can be completed.' };
  }
  const startMs = new Date(session.startTime).getTime();
  if (referenceTime.getTime() < startMs) {
    return {
      allowed: false,
      reason: 'You cannot complete a session before its scheduled start time.',
    };
  }
  return { allowed: true, reason: '' };
}

/**
 * Creates a future slot relative to now (or a given baseDate).
 */
export function createFutureSlot(id, dayOffset, hour, minute, durationMinutes, baseDate = new Date()) {
  const start = new Date(baseDate);
  start.setDate(start.getDate() + dayOffset);
  start.setHours(hour, minute, 0, 0);

  // If dayOffset === 0 and the time has already passed today, bump to tomorrow
  if (start.getTime() <= baseDate.getTime()) {
    start.setDate(start.getDate() + 1);
  }

  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  return {
    id,
    startTime: start.toISOString(),
    endTime: end.toISOString(),
  };
}

/**
 * Formats an ISO timestamp into a local date string, e.g., "Wed, Dec 16, 2026".
 */
export function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats an ISO timestamp into a short local date, e.g., "Dec 16".
 */
export function formatShortDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats an ISO timestamp into local time, e.g., "10:00 AM".
 */
export function formatTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Formats a time range, e.g., "10:00 AM – 11:00 AM".
 */
export function formatTimeRange(startIso, endIso) {
  return `${formatTime(startIso)} – ${formatTime(endIso)}`;
}

/**
 * Formats an ISO timestamp into full local date & time.
 */
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
