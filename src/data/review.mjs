// Eight patches from https://github.com/Shrey-Parikh31/optic-review-lab (eval/heldout_v1/cases.json), in another order.
// `run` is the new line ported to JavaScript, `tests` are the repository's own [arguments, expected] pairs.
export const PATCHES = [
  { id: "H05", rule: "A heat alarm turns on at 80 °C and stays on until it drops below 75 °C.", fn: "alarm", args: ["old", "temp"],
    before: "if (temp >= 80) return 1;\nif (temp < 75) return 0;\nreturn old;", after: "return temp >= (old ? 76 : 80);",
    run: (old, temp) => Number(temp >= (old ? 76 : 80)), tests: [[[1, 75], 1], [[0, 79], 0], [[1, 74], 0], [[0, 80], 1]],
    why: "At exactly 75 °C the alarm should still be on. The new line turns it off one degree early." },
  { id: "H08", rule: "Average two sensor readings and round down.", fn: "average", args: ["a", "b"],
    before: "return (uint16_t)(((uint32_t)a + b) / 2u);", after: "return (uint16_t)((a & b) + ((a ^ b) >> 1));",
    run: (a, b) => (a & b) + ((a ^ b) >> 1), tests: [[[65535, 65535], 65535], [[0, 65535], 32767], [[4, 5], 4], [[3, 7], 5]],
    why: "It looks strange, but it’s right. It’s a known way to average two numbers without the sum growing too big." },
  { id: "H04", rule: "If a read fails, try again, but no more than twice.", fn: "retry_read", args: ["ok", "retries"],
    before: "if (ok) return 0;\nreturn retries < 2;", after: "return !(ok || retries >= 2u);",
    run: (ok, retries) => Number(!(ok || retries >= 2)), tests: [[[0, 0], 1], [[0, 1], 1], [[0, 2], 0], [[1, 0], 0]],
    why: "Same rule, written the other way round. It still stops after two retries." },
  { id: "H07", rule: "Keep the newest good reading. Zero counts as a good reading.", fn: "update_sample", args: ["prev", "sample", "valid"],
    before: "if (!valid) return prev;\nreturn sample;", after: "return (valid && sample) ? sample : prev;",
    run: (prev, sample, valid) => (valid && sample ? sample : prev), tests: [[[7, 0, 1], 0], [[0, 3, 1], 3], [[7, 9, 0], 7]],
    why: "In C, zero also means “no”. A real reading of 0 gets thrown away and the old 7 stays." },
  { id: "H03", rule: "Round hundredths of a degree to a whole degree. Halves round away from zero.", fn: "whole_degrees", args: ["centi"],
    before: "return centi < 0 ? (centi - 50) / 100\n                 : (centi + 50) / 100;", after: "return (centi + 50) / 100;",
    run: (centi) => Math.trunc((centi + 50) / 100) + 0, tests: [[[-150], -2], [[-151], -2], [[149], 1], [[150], 2], [[-49], 0]],
    why: "It works above zero and fails below it. −1.5 °C should round to −2, and it gives −1." },
  { id: "H02", rule: "Count the ticks since last time. The counter goes back to 0 after 65,535.", fn: "elapsed", args: ["prev", "now"],
    before: "return now >= prev ? (uint32_t)now - prev\n                   : 65536u - prev + now;", after: "return (uint16_t)((uint32_t)now - prev);",
    run: (prev, now) => (now - prev) & 65535, tests: [[[65535, 0], 1], [[42, 42], 0], [[3, 10], 7], [[32768, 32767], 65535]],
    why: "Keeping only 16 bits handles the jump back to 0 by itself. From 65,535 to 0 is one tick." },
  { id: "H01", rule: "Turn a sensor code into a signed number, where 2048 means zero.", fn: "sample_counts", args: ["code"],
    before: "return (int32_t)code - 2048;", after: "return (int32_t)(code ^ 2048) - 2048;",
    run: (code) => (code ^ 2048) - 2048, tests: [[[0], -2048], [[2047], -1], [[2048], 0], [[4095], 2047]],
    why: "The middle moved. A code of 2048 should give 0, and it gives −2048." },
  { id: "H06", rule: "Change which lane is selected and leave every other bit alone.", fn: "set_lane", args: ["reg", "lane"],
    before: "return (uint8_t)((reg & 0xcfu) | (lane << 4));", after: "return (uint8_t)(reg ^ ((reg ^ (lane << 4)) & 0x30u));",
    run: (reg, lane) => (reg ^ ((reg ^ (lane << 4)) & 0x30)) & 255, tests: [[[255, 0], 207], [[0, 3], 48], [[165, 1], 149], [[85, 2], 101]],
    why: "Harder to read, same result. Only the two lane bits can change." },
];
/** Runs a patch over its tests. A patch has a bug when any example comes back wrong. */
export const check = ({ run, tests }) => tests.map(([args, want]) => ({ args, want, got: run(...args) }));
export const buggy = (patch) => check(patch).some(({ want, got }) => want !== got);
