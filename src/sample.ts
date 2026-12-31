export const day = 86400000;
export const categories = [
  "Hostel",
  "Library",
  "Dining",
  "Transport",
  "Academics",
  "Sports",
  "Campus",
  "Miscellaneous",
];
export const examples = [
  [
    "Should students be allowed to choose their roommates?",
    "Let residents request a roommate by mutual consent before random allocation. Anyone without a match would enter the usual draw.",
    3,
  ],
  [
    "Should the library stay open until midnight?",
    "Extend reading room access by two hours during exam weeks with an additional evening staff shift.",
    5,
  ],
  [
    "Should dinner service run until 10 PM?",
    "Keep one mess counter open for students returning from labs and practice.",
    2,
  ],
  [
    "Should we add a weekend shuttle to the station?",
    "Run a shuttle every two hours on Saturday and Sunday, starting at the main gate.",
    4,
  ],
  [
    "Should Wednesdays be free of graded quizzes?",
    "Reserve one day for project work. Scheduled midterms and final exams would be exempt.",
    6,
  ],
  [
    "Should the courts open at 5 AM?",
    "Allow early bookings for badminton and basketball with a quiet hour before 6 AM.",
    7,
  ],
  [
    "Should we install more water refill stations?",
    "Add filtered water stations near the lecture halls.",
    0,
  ],
  [
    "Should we start a campus lost and found desk?",
    "Set up a staffed desk in the student centre for collecting and returning lost items.",
    6,
  ],
] as const;
export function seed(start: number) {
  return examples.map(([question, detail, d], i) => ({
    id: "v2sample" + i,
    question,
    detail,
    category: categories[i],
    end: start + day * d,
    state: d ? "Open" : "Approved",
    response: d
      ? ""
      : "Two refill stations will be installed beside the lecture halls next term.",
    author: "sample",
    tradeoff: costs[i],
    duration: d,
  }));
}
const costs = [
  "Roommate pairs give up their choice of hostel block and floor.",
  "The library would open at 9 AM instead of 7 AM during exams.",
  "Breakfast would start at 8 AM so the mess staff can rest after the late shift.",
  "Every student would pay ₹1,000 extra per semester, even if they never ride.",
  "The same quizzes would be spread across four days, so two could fall on one day.",
  "The courts would close at 8 PM instead of 10 PM to keep staffing hours the same.",
  "The campus would postpone new shaded seating until next term.",
  "Each club would have to cover one two-hour desk shift per month.",
];
