/**
 * Centralized application configuration.
 * Update STUDENT_ROLL_NUMBER here to change it everywhere on the platform.
 */
export const APP_CONFIG = {
  APP_NAME: 'SkillSwap',
  TAGLINE: 'Teach One Hour. Learn One Hour.',
  STUDENT_ROLL_NUMBER: '[2601030021]',
  STARTING_CREDITS: 10,
  MIN_CREDIT_COST: 1,
  MAX_CREDIT_COST: 5,
  MAX_ACTIVE_BOOKINGS: 3,
  FULL_REFUND_WINDOW_HOURS: 2,
  STORAGE_KEY: 'skillswap_app_state_v1',
  SCHEMA_VERSION: 1,
};

export const CATEGORIES = [
  'Programming',
  'Web Development',
  'Artificial Intelligence',
  'Design',
  'UI/UX',
  'Communication',
  'Business',
  'Mathematics',
  'Music',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const SESSION_DURATIONS = [30, 60];

export const SESSION_STATUS = {
  BOOKED: 'Booked',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const TRANSACTION_TYPES = {
  BOOKING: 'booking',
  REFUND: 'refund',
  EARNING: 'earning',
};
