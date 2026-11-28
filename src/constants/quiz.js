// Compatibility quiz: 7 short questions, ~1 minute. Answers feed the match score.
// Each option: [value, label, sub-line]. Questions follow the project doc
// (sleep, cleanliness, noise, guests, smoking, chores, budget).
export const QUIZ = [
  {
    id: 'sleep',
    icon: 'moon-waning-crescent',
    title: 'When do you usually go to sleep?',
    options: [
      ['early', 'Early bird', 'Lights out before 10 pm'],
      ['mid', 'In between', 'Around 10 pm to midnight'],
      ['late', 'Night owl', 'After midnight'],
    ],
  },
  {
    id: 'clean',
    icon: 'broom',
    title: 'How tidy do you keep your space?',
    options: [
      ['spotless', 'Spotless', 'Everything has its place'],
      ['tidy', 'Fairly tidy', 'Cleaned up regularly'],
      ['relaxed', 'Relaxed', 'A bit of mess is fine'],
    ],
  },
  {
    id: 'noise',
    icon: 'volume-medium',
    title: 'How much noise is OK at home?',
    options: [
      ['quiet', 'Quiet', 'I study, work or sleep a lot at home'],
      ['some', 'Some noise', 'Music or calls now and then'],
      ['lively', 'Lively', 'The more the merrier'],
    ],
  },
  {
    id: 'guests',
    icon: 'account-group-outline',
    title: 'How often will you have guests over?',
    options: [
      ['rarely', 'Rarely', 'Mostly just us'],
      ['sometimes', 'Sometimes', 'A few times a month'],
      ['often', 'Often', 'Most weeks'],
    ],
  },
  {
    id: 'smoking',
    icon: 'smoking-off',
    title: 'What about smoking?',
    options: [
      ['none', 'No smoking, please', 'Not inside or around the home'],
      ['outside', 'Fine outside only', 'Not inside the home'],
      ['smoker', 'I smoke', 'And I’m fine with it at home'],
    ],
  },
  {
    id: 'chores',
    icon: 'format-list-checks',
    title: 'How should chores be shared?',
    options: [
      ['rota', 'A fair weekly rota', 'Everyone takes turns'],
      ['flex', 'Whoever notices first', 'Relaxed and flexible'],
      ['cleaner', 'Hire a cleaner', 'And split the cost'],
    ],
  },
  {
    id: 'budget',
    icon: 'cash-multiple',
    title: 'What’s your monthly rent budget?',
    options: [
      ['u15', 'Under 15,000 PKR', ''],
      ['15_25', '15,000 – 25,000 PKR', ''],
      ['25_40', '25,000 – 40,000 PKR', ''],
      ['40p', '40,000 PKR or more', ''],
    ],
  },
];
