# Amer Karim — Drift Velocity

How fast the electrons in a wire actually move. A current of a couple of amps through a lab wire sets them drifting at a fraction of a millimetre per second, while the lamp lights the instant you close the switch. This page works out that speed, the current density behind it, and how long one electron takes to cross a metre.

**Live page:** https://amerkarim2.github.io/Amer-Karim-Drift-Velocity/

## What it does

- **Current to drift velocity.** The current, the wire diameter and the metal give the drift velocity, the current density, the cross-section area and the time one electron takes to travel a metre, with that time also written out in minutes or hours.
- **Current density to drift velocity.** When the density is already known, the speed follows directly without needing the area.
- **A comparison of three metals** at the same 2 A and the same 1 mm wire, which shows why the metal with fewer charge carriers per cubic metre needs the faster drift.

Every number comes from `lib.js`, the same file the test suite runs.

## The physics

The current through a wire is the charge that crosses a section each second, and that charge is carried by the free electrons in the metal:

    I = n A v e

so the drift velocity is

    v = I / (n A e)

with `n` the number of free electrons per cubic metre, `A` the cross-section and `e` the elementary charge. Copper has about 8.5 × 10²⁸ free electrons in a cubic metre. Two amps through a 1 mm wire is 2.55 × 10⁶ A m⁻², which sets the drift at 1.87 × 10⁻⁴ m s⁻¹, a fifth of a millimetre per second, and one electron needs about 5 348 seconds, an hour and a half, to cover a metre.

Nothing here contradicts the light coming on at once: the electric field travels down the wire at close to the speed of light, and every electron in the circuit starts drifting almost together. The electrons crawl; the signal does not.

## Worked cases

- 2 A, 1 mm copper: 0.187 mm/s, 2.546 × 10⁶ A/m², 5 348 s for a metre.
- Half the diameter: four times the current density and four times the drift.
- Silver at the same current drifts faster than copper, in the ratio 8.5 / 5.9.

## What it does not do

No temperature dependence of the number density, no semiconductor carriers, no magnetic effects. The three metals use the usual textbook values for their free electron density.

## Why the numbers can be trusted

The suite in `test/drift.test.mjs` covers 12 cases: the area of a 1 mm wire, the current density at 2 A, the drift velocity and its millimetre figure, the travel time for a metre, the doubling with the current, the factor of four when the diameter is halved, the silver against copper ratio, the round trip from current density, every refusal (a zero or negative diameter, a busbar, a negative current, a zero density, a negative distance, a word), the material table, the library in a bare context with no `module` object, and that the page loads the same library and holds no second copy of the number densities.

```bash
npm test
```

## Files

- `lib.js` — the physics, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/drift.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

MIT licensed.
