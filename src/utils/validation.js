import {
  APP_CONFIG,
  CATEGORIES,
  SESSION_DURATIONS,
  SKILL_LEVELS,
} from '../config/appConfig';
import { isPastSlot } from './dateUtils';

/**
 * Validates skill offer creation form input.
 */
export function validateOfferInput(input) {
  const errors = {};

  if (!input.title || !input.title.trim()) {
    errors.title = 'Skill title is required.';
  } else if (input.title.trim().length < 3) {
    errors.title = 'Skill title must be at least 3 characters.';
  }

  if (!input.category || !CATEGORIES.includes(input.category)) {
    errors.category = 'Please select a valid category.';
  }

  if (!input.level || !SKILL_LEVELS.includes(input.level)) {
    errors.level = 'Please select a valid skill level.';
  }

  const durationNum = Number(input.duration);
  if (!SESSION_DURATIONS.includes(durationNum)) {
    errors.duration = 'Duration must be either 30 or 60 minutes.';
  }

  const costNum = Number(input.creditCost);
  if (
    Number.isNaN(costNum) ||
    !Number.isInteger(costNum) ||
    costNum < APP_CONFIG.MIN_CREDIT_COST ||
    costNum > APP_CONFIG.MAX_CREDIT_COST
  ) {
    errors.creditCost = `Credit cost must be a whole number between ${APP_CONFIG.MIN_CREDIT_COST} and ${APP_CONFIG.MAX_CREDIT_COST}.`;
  }

  if (!input.description || !input.description.trim()) {
    errors.description = 'Description is required.';
  } else if (input.description.trim().length < 15) {
    errors.description = 'Please provide a meaningful description (at least 15 characters).';
  }

  if (!Array.isArray(input.slots) || input.slots.length === 0) {
    errors.slots = 'At least one future time slot is required.';
  } else {
    const now = new Date();
    const invalidSlot = input.slots.find((slot) => {
      if (!slot.startTime || !slot.endTime) return true;
      const start = new Date(slot.startTime);
      const end = new Date(slot.endTime);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return true;
      if (end.getTime() <= start.getTime()) return true;
      return isPastSlot(slot, now);
    });
    if (invalidSlot) {
      errors.slots = 'All time slots must be valid future dates and times.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
