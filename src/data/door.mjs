// A rush in the browser. The two rules are admission.py from https://github.com/Shrey-Parikh31/rush-hour-lab, line for line.
// Person 0 is Greg. `held` is how many seats each person has now.
const taken = (held) => held.reduce((a, b) => a + b, 0);
export const noRule = (who, held, limit) => taken(held) + 1 <= limit;
export const admit = (who, held, limit) => taken(held) + held.filter((n, i) => i !== who && n === 0).length + 1 <= limit;
export const admitPolite = (who, held, limit) => admit(who, held, limit)
  && (held[who] < Math.floor(limit / held.length) || limit - taken(held) - 1 >= 2);

export const DOORS = [{ name: "No rule", rule: noRule }, { name: "First rule", rule: admit }, { name: "Polite rule", rule: admitPolite }];
export const SECONDS = 120, QUIET = 0.3; // Ana, Ben and Cam each send 0.3 requests a second

// Seconds one request takes with n being served at once: a straight line through the 2,050 answered requests in exp6 and exp7.
export const ALONE = 1.047, EACH = 0.271;

/** Repeatable random numbers (mulberry32), so every rule can face the same rush. */
function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/** Two minutes of requests, at random moments. */
export function traffic(gregRate, seed) {
  const next = random(seed), asks = [];
  [gregRate, QUIET, QUIET, QUIET].forEach((rate, who) => {
    for (let t = -Math.log(1 - next()) / rate; t < SECONDS; t -= Math.log(1 - next()) / rate) asks.push({ t, who });
  });
  return asks.sort((a, b) => a.t - b.t);
}

/** Send a rush through one rule. Gives the same shape as a recorded run. */
export function rush(asks, rule, limit) {
  const held = [0, 0, 0, 0], live = [], refused = Array(60).fill(0), spans = [];
  const sent = { greg: 0, others: 0 }, answered = { greg: 0, others: 0 };
  let now = 0;
  const work = (to) => { const speed = 1 / (ALONE + EACH * live.length); for (const r of live) r.left -= (to - now) * speed; now = to; };
  const until = (to) => {
    while (live.length) {
      const first = live.reduce((a, b) => (b.left < a.left ? b : a)), done = now + first.left * (ALONE + EACH * live.length);
      if (done > to) break;
      work(done);
      live.splice(live.indexOf(first), 1);
      held[first.who]--;
      first.span.end = done;
    }
    work(to);
  };
  for (const { t, who } of asks) {
    until(t);
    const side = who ? "others" : "greg";
    sent[side]++;
    if (rule(who, held, limit)) {
      answered[side]++;
      held[who]++;
      const span = { side, start: t, end: Infinity };
      spans.push(span);
      live.push({ who, left: 1, span });
    } else if (who) refused[Math.min(59, Math.floor(t / 2))]++;
  }
  until(Infinity);
  const seats = (side) => refused.map((_, i) => spans.filter((s) => s.side === side && s.start <= 1 + 2 * i && 1 + 2 * i < s.end).length);
  return { greg: seats("greg"), others: seats("others"), refused, sent, answered };
}
