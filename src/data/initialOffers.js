import { createFutureSlot } from '../utils/dateUtils';

/**
 * Generates the initial 12+ skill offers with dynamic future slots across the next 7 days.
 */
export function buildInitialOffers(baseDate = new Date()) {
  const nowIso = baseDate.toISOString();

  return [
    {
      id: 'offer_01',
      mentorId: 'member_01',
      title: 'Python Fundamentals',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      description:
        'Master Python syntax, loops, functions, lists, and dictionaries through hands-on coding exercises tailored for beginners.',
      slots: [
        createFutureSlot('slot_01_1', 1, 10, 0, 60, baseDate),
        createFutureSlot('slot_01_2', 2, 14, 0, 60, baseDate),
        createFutureSlot('slot_01_3', 4, 17, 0, 60, baseDate),
        createFutureSlot('slot_01_4', 6, 11, 0, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r1', raterId: 'member_02', stars: 5, createdAt: nowIso },
        { sessionId: 'seed_r2', raterId: 'member_03', stars: 5, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_02',
      mentorId: 'member_02',
      title: 'Advanced Java Programming',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      description:
        'Deep dive into Java Streams, multithreading, concurrency patterns, and JVM performance tuning for technical interviews.',
      slots: [
        createFutureSlot('slot_02_1', 1, 15, 0, 60, baseDate),
        createFutureSlot('slot_02_2', 3, 18, 0, 60, baseDate),
        createFutureSlot('slot_02_3', 5, 16, 0, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r3', raterId: 'member_01', stars: 5, createdAt: nowIso },
        { sessionId: 'seed_r4', raterId: 'member_04', stars: 4, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_03',
      mentorId: 'member_01',
      title: 'React for Beginners',
      category: 'Web Development',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      description:
        'Learn JSX, components, props, state, and hooks by building an interactive mini-app from scratch in one focused hour.',
      slots: [
        createFutureSlot('slot_03_1', 1, 12, 0, 60, baseDate),
        createFutureSlot('slot_03_2', 3, 11, 0, 60, baseDate),
        createFutureSlot('slot_03_3', 5, 14, 30, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r5', raterId: 'member_03', stars: 5, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_04',
      mentorId: 'member_03',
      title: 'UI/UX Design Fundamentals',
      category: 'UI/UX',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      description:
        'Understand visual hierarchy, spacing systems, accessibility contrast, and user flows to design clean SaaS interfaces.',
      slots: [
        createFutureSlot('slot_04_1', 1, 11, 0, 60, baseDate),
        createFutureSlot('slot_04_2', 2, 16, 0, 60, baseDate),
        createFutureSlot('slot_04_3', 5, 10, 30, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r6', raterId: 'member_01', stars: 5, createdAt: nowIso },
        { sessionId: 'seed_r7', raterId: 'member_04', stars: 5, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_05',
      mentorId: 'member_03',
      title: 'Figma Masterclass',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      description:
        'Master auto-layout, component variants, design tokens, and interactive prototyping in Figma for production handoff.',
      slots: [
        createFutureSlot('slot_05_1', 2, 10, 0, 60, baseDate),
        createFutureSlot('slot_05_2', 4, 15, 0, 60, baseDate),
        createFutureSlot('slot_05_3', 6, 13, 0, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r8', raterId: 'member_02', stars: 4, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_06',
      mentorId: 'member_04',
      title: 'Public Speaking & Pitching',
      category: 'Communication',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description:
        'Overcome stage fright, structure compelling 3-minute pitches, and practice vocal pacing with live feedback.',
      slots: [
        createFutureSlot('slot_06_1', 1, 16, 0, 30, baseDate),
        createFutureSlot('slot_06_2', 2, 17, 30, 30, baseDate),
        createFutureSlot('slot_06_3', 4, 12, 0, 30, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r9', raterId: 'member_01', stars: 5, createdAt: nowIso },
        { sessionId: 'seed_r10', raterId: 'member_03', stars: 4, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_07',
      mentorId: 'member_04',
      title: 'English Communication Lab',
      category: 'Communication',
      level: 'Intermediate',
      duration: 30,
      creditCost: 1,
      description:
        'Improve conversational fluency, interview articulation, and concise professional writing in a supportive 1-on-1 session.',
      slots: [
        createFutureSlot('slot_07_1', 1, 9, 30, 30, baseDate),
        createFutureSlot('slot_07_2', 3, 13, 30, 30, baseDate),
        createFutureSlot('slot_07_3', 6, 16, 30, 30, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r11', raterId: 'member_02', stars: 4, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_08',
      mentorId: 'member_02',
      title: 'Data Structures & Algorithms',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      description:
        'Break down trees, graphs, sliding window, and dynamic programming problems with clear mental models and dry runs.',
      slots: [
        createFutureSlot('slot_08_1', 2, 11, 0, 60, baseDate),
        createFutureSlot('slot_08_2', 4, 18, 0, 60, baseDate),
        createFutureSlot('slot_08_3', 6, 15, 0, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r12', raterId: 'member_01', stars: 5, createdAt: nowIso },
        { sessionId: 'seed_r13', raterId: 'member_03', stars: 5, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_09',
      mentorId: 'member_02',
      title: 'Machine Learning Basics',
      category: 'Artificial Intelligence',
      level: 'Beginner',
      duration: 60,
      creditCost: 4,
      description:
        'Understand linear regression, classification, train/test splits, and scikit-learn workflows without heavy math jargon.',
      slots: [
        createFutureSlot('slot_09_1', 1, 18, 30, 60, baseDate),
        createFutureSlot('slot_09_2', 3, 14, 0, 60, baseDate),
        createFutureSlot('slot_09_3', 5, 11, 0, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r14', raterId: 'member_04', stars: 5, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_10',
      mentorId: 'member_03',
      title: 'Graphic Designing & Brand Kits',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description:
        'Learn typography pairing, color psychology, and layout grids to craft cohesive social graphics and pitch decks.',
      slots: [
        createFutureSlot('slot_10_1', 1, 14, 0, 30, baseDate),
        createFutureSlot('slot_10_2', 3, 17, 0, 30, baseDate),
        createFutureSlot('slot_10_3', 5, 15, 30, 30, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r15', raterId: 'member_04', stars: 4, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_11',
      mentorId: 'member_04',
      title: 'Digital Marketing & Growth',
      category: 'Business',
      level: 'Intermediate',
      duration: 30,
      creditCost: 3,
      description:
        'Build acquisition funnels, SEO checklists, and high-converting landing copy for student startups and side projects.',
      slots: [
        createFutureSlot('slot_11_1', 2, 13, 0, 30, baseDate),
        createFutureSlot('slot_11_2', 4, 16, 30, 30, baseDate),
        createFutureSlot('slot_11_3', 6, 10, 0, 30, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r16', raterId: 'member_01', stars: 4, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_12',
      mentorId: 'member_01',
      title: 'Business & Startup Fundamentals',
      category: 'Business',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      description:
        'Validate startup ideas, map lean canvas models, and scope an MVP without over-engineering.',
      slots: [
        createFutureSlot('slot_12_1', 2, 18, 0, 60, baseDate),
        createFutureSlot('slot_12_2', 4, 11, 30, 60, baseDate),
        createFutureSlot('slot_12_3', 6, 17, 0, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r17', raterId: 'member_02', stars: 3, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_13',
      mentorId: 'member_02',
      title: 'Linear Algebra for ML',
      category: 'Mathematics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description:
        'Visual intuition for vectors, matrices, eigenvalues, and dot products used in modern machine learning.',
      slots: [
        createFutureSlot('slot_13_1', 3, 10, 0, 60, baseDate),
        createFutureSlot('slot_13_2', 5, 18, 0, 60, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r18', raterId: 'member_03', stars: 5, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
    {
      id: 'offer_14',
      mentorId: 'member_03',
      title: 'Acoustic Guitar Chords & Rhythm',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description:
        'Learn open chords, clean transitions, and essential strumming patterns to play your first songs in 30 minutes.',
      slots: [
        createFutureSlot('slot_14_1', 2, 19, 0, 30, baseDate),
        createFutureSlot('slot_14_2', 5, 19, 0, 30, baseDate),
      ],
      ratings: [
        { sessionId: 'seed_r19', raterId: 'member_01', stars: 5, createdAt: nowIso },
      ],
      createdAt: nowIso,
    },
  ];
}
