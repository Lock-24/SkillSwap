import { generateOfferId } from '../utils/calculations';
import { validateOfferInput } from '../utils/validation';

/**
 * Validates and creates a new skill offer for the current mentor.
 */
export function createOffer(state, { mentorId, input }) {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { success: false, message: 'Mentor account not found.', errors: {}, nextState: state };
  }

  const validation = validateOfferInput(input);
  if (!validation.valid) {
    return {
      success: false,
      message: 'Please fix the highlighted form errors.',
      errors: validation.errors,
      nextState: state,
    };
  }

  const offerId = generateOfferId(state.offers);
  const nowIso = new Date().toISOString();

  const normalizedSlots = input.slots
    .map((slot, index) => ({
      id: slot.id || `${offerId}_slot_${index + 1}_${Date.now()}`,
      startTime: new Date(slot.startTime).toISOString(),
      endTime: new Date(slot.endTime).toISOString(),
    }))
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const newOffer = {
    id: offerId,
    mentorId,
    title: input.title.trim(),
    category: input.category,
    level: input.level,
    duration: Number(input.duration),
    creditCost: Number(input.creditCost),
    description: input.description.trim(),
    slots: normalizedSlots,
    ratings: [],
    createdAt: nowIso,
  };

  const nextState = {
    ...state,
    offers: [newOffer, ...state.offers],
  };

  return {
    success: true,
    message: `"${newOffer.title}" is now live in the Skill Marketplace!`,
    errors: {},
    offer: newOffer,
    nextState,
  };
}
