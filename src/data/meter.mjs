// The line context-meter prints above the prompt, from https://github.com/Shrey-Parikh31/context-meter (hooks/register.tsx). Keep the two in step.
export const level = (p) => (p >= 75 ? 2 : p >= 50 ? 1 : 0);
export const line = (p, window) => `Context ${Math.round(p)}% (${Math.round(p / 100 * window / 1000)}k of ${Math.round(window / 1000)}k tokens)`;
export const tip = (p) => ["", "getting heavy", "time for /handoff"][level(p)];
export const toast = (p) => ["", `Chat is ${Math.round(p)}% full. Plan to hand off soon.`, `Chat is ${Math.round(p)}% full. Type /handoff and start a fresh chat.`][level(p)];
