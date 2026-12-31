// The shop's rules, from docs/architecture.md in https://github.com/Shrey-Parikh31/stagerush.
export const HOLD = 120; // seconds a fan has to pay
export const AT_ONCE = 40; // fans let in to shop together, never more than there are free seats

/**
 * Sell `free` seats to a crowd. Every round, the fans inside each pick a seat that looks free to them.
 * With the safeguards (`lock`), one of them gets it and the rest pick again. Without them, everyone who picked it gets a ticket.
 * Gives one entry per round, each a list of [seat, tickets sold for it], and the fans left with nothing.
 */
export function sell(free, fans, lock, random = Math.random) {
  const rounds = [];
  let left = [...free], waiting = fans;
  while (left.length && waiting) {
    const picks = new Map();
    for (let n = Math.min(AT_ONCE, left.length, waiting); n; n--) {
      const seat = left[Math.floor(random() * left.length)];
      picks.set(seat, (picks.get(seat) ?? 0) + 1);
    }
    const round = [...picks].map(([seat, n]) => [seat, lock ? 1 : n]);
    rounds.push(round);
    waiting -= round.reduce((a, [, n]) => a + n, 0);
    left = left.filter((s) => !picks.has(s));
  }
  return { rounds, missed: waiting };
}
