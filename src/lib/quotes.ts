export const QUOTES: { text: string; author: string }[] = [
  { text: "The best way to predict the future is to build it.", author: "Alan Kay" },
  { text: "Amateurs sit and wait for inspiration; the rest of us just get up and go to work.", author: "Stephen King" },
  { text: "Small daily improvements are the key to staggering long-term results.", author: "James Clear" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "A year from now you may wish you had started today.", author: "Karen Lamb" },
  { text: "Your work is going to fill a large part of your life. The only way to be truly satisfied is to do what you believe is great work.", author: "Steve Jobs" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Do the hard jobs first. The easy jobs will take care of themselves.", author: "Dale Carnegie" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Revenue solves most problems. Go find the next client.", author: "Naval Ravikant" },
  { text: "Consistency is what transforms average into excellence.", author: "Unknown" },
  { text: "Every client you win today is proof the plan is working.", author: "Unknown" },
  { text: "Ship it, then improve it.", author: "Reid Hoffman" },
  { text: "What gets measured gets managed.", author: "Peter Drucker" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Momentum solves 80% of your problems.", author: "Unknown" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "You are one follow-up away from your next client.", author: "Unknown" },
];

// Deterministic per-day pick so the quote stays the same all day but changes daily.
export function quoteOfTheDay() {
  const now = new Date();
  const dayNumber = Math.floor(now.getTime() / (1000 * 60 * 60 * 24));
  return QUOTES[dayNumber % QUOTES.length];
}

export const HERO_SUBTITLES: string[] = [
  "Let's build something great today.",
  "Small progress beats perfect plans.",
  "Every client starts with one message.",
  "Focus. Build. Ship.",
  "One task at a time gets you there.",
  "Today's effort is tomorrow's proof.",
  "Show up. That's most of it.",
];

export function heroSubtitleOfTheDay() {
  const now = new Date();
  const dayNumber = Math.floor(now.getTime() / (1000 * 60 * 60 * 24));
  return HERO_SUBTITLES[(dayNumber + 3) % HERO_SUBTITLES.length];
}
