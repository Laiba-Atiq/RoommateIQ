import { QUIZ } from '../constants/quiz';

// Compatibility score (0-100) from two sets of quiz answers.
// Each habit counts only when the answers are the same: same = full marks, any
// difference = zero, so a person who differs on everything scores 0%. Sleep and
// cleanliness count most (project doc: weighted similarity).
const WEIGHT = { sleep: 3, clean: 3, noise: 2, guests: 2, smoking: 2, chores: 1, budget: 2 };

export function matchScore(a = {}, b = {}) {
  let got = 0;
  let max = 0;
  for (const q of QUIZ) {
    if (!a[q.id] || !b[q.id]) continue; // only compare what both answered
    const w = WEIGHT[q.id] ?? 1;
    max += w;
    if (a[q.id] === b[q.id]) got += w;
  }
  return max ? Math.round((100 * got) / max) : 70;
}

// Rent (PKR/month) -> the same budget buckets the quiz uses
export const budgetBucket = (rent) => (rent < 15000 ? 'u15' : rent < 25000 ? '15_25' : rent < 40000 ? '25_40' : '40p');
