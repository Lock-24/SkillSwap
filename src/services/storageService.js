import { APP_CONFIG } from '../config/appConfig';
import { initialMembers } from '../data/initialMembers';
import { buildInitialOffers } from '../data/initialOffers';

/**
 * Builds a fresh initial state using the current system time for future slots.
 */
export function getInitialState() {
  return {
    members: initialMembers.map((m) => ({ ...m })),
    offers: buildInitialOffers(new Date()),
    sessions: [],
    transactions: [],
    currentMemberId: initialMembers[0].id,
    schemaVersion: APP_CONFIG.SCHEMA_VERSION,
  };
}

/**
 * Loads application state from LocalStorage safely, falling back to initial data if missing or invalid.
 */
export function loadState() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    if (!raw) {
      const fresh = getInitialState();
      saveState(fresh);
      return fresh;
    }

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.schemaVersion !== APP_CONFIG.SCHEMA_VERSION ||
      !Array.isArray(parsed.members) ||
      parsed.members.length === 0 ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.sessions) ||
      !Array.isArray(parsed.transactions)
    ) {
      const fresh = getInitialState();
      saveState(fresh);
      return fresh;
    }

    const validMemberIds = new Set(parsed.members.map((m) => m.id));
    const currentMemberId = validMemberIds.has(parsed.currentMemberId)
      ? parsed.currentMemberId
      : parsed.members[0].id;

    return {
      ...parsed,
      currentMemberId,
    };
  } catch {
    const fresh = getInitialState();
    saveState(fresh);
    return fresh;
  }
}

/**
 * Persists application state to LocalStorage immediately.
 */
export function saveState(state) {
  try {
    localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save SkillSwap state:', err);
  }
}

/**
 * Resets LocalStorage to fresh demo data.
 */
export function resetState() {
  const fresh = getInitialState();
  saveState(fresh);
  return fresh;
}
