// Three made-up drives for the detector, in g, ten readings a second. Minus is braking.
const flat = (n) => Array(n).fill(0), push = (g, n) => Array(n).fill(g);
export const DRIVES = [
  { name: "Gentle drive", g: [...flat(6), ...push(.2, 5), ...flat(9), ...push(-.22, 5), ...flat(10), ...push(.18, 5), ...flat(9), ...push(-.24, 4), ...flat(8)] },
  { name: "Stop and go", g: [...flat(5), ...push(-.45, 3), ...flat(14), ...push(.42, 3), ...flat(14), ...push(-.5, 3), ...flat(5), ...push(-.42, 2), ...flat(14), ...push(.44, 3), ...flat(6)] },
  { name: "Emergency stop", g: [...flat(6), ...push(.14, 10), ...flat(4), ...push(-.85, 5), ...flat(3), ...push(.4, 2), ...flat(14)] },
];
