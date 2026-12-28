// A port of temperature_c() from https://github.com/Shrey-Parikh31/optic-review-lab (firmware/temperature.c). Keep the two in step.
const counts = (msb, lsb) => { const c = msb * 256 + lsb; return c >= 32768 ? c - 65536 : c; };
export const decode = (msb, lsb) => counts(msb, lsb) / 256;
/** The tempting version: C integer division, which throws the fraction away. */
export const decodeWhole = (msb, lsb) => Math.trunc(counts(msb, lsb) / 256) + 0;
/** The six vectors in tests/test_temperature.c. */
export const VECTORS = [[0x00, 0x00, 0], [0x19, 0x80, 25.5], [0xff, 0x80, -0.5], [0xff, 0xff, -0.00390625], [0x80, 0x00, -128], [0x7f, 0xff, 127.99609375]];
