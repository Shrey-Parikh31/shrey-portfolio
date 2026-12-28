// Shared between the entrance (DOM) and the figure (WebGL); read every frame, so it stays out of React.
// `ready` turns true once the model can be drawn; `expected` turns false if it never will be, and the page arrives alone.
// phase: "waiting" off screen, "swing" while `t` runs 0 to 1, "perched" once landed.
export const stage = { phase: "perched", t: 1, expected: true, ready: false, grip: [0, 0], cast: [0, 0] };
