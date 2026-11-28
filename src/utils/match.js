import { QUIZ } from '../constants/quiz';

// Compatibility score (0-100) from two sets of quiz answers.
// Each question is compared on its ordered options (early -> late, quiet ->
// lively ...): same answer = full marks, opposite ends = zero. Sleep and
// cleanliness count most (project doc: weighted similarity).
const WEIGHT = { sleep: 3, clean: 3, noise: 2, guests: 2, smoking: 2, chores: 1, budget: 2 };

export function matchScore(a = {}, b = {}) {
  let got = 0;
  let max = 0;
  for (const q of QUIZ) {
    if (!a[q.id] || !b[q.id]) continue; // only compare what both answered
    const idx = (v) => q.options.findIndex((o) => o[0] === v);
    const w = WEIGHT[q.id] ?? 1;
    max += w;
    got += w * (1 - Math.abs(idx(a[q.id]) - idx(b[q.id])) / (q.options.length - 1));
  }
  return max ? Math.round((100 * got) / max) : 70;
}

// Rent (PKR/month) -> the same budget buckets the quiz uses
export const budgetBucket = (rent) => (rent < 15000 ? 'u15' : rent < 25000 ? '15_25' : rent < 40000 ? '25_40' : '40p');
