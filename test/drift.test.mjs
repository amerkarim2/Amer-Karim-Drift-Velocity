import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import d from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

test('a 1 mm wire has an area of 7.854e-7 square metres', () => {
  assert.ok(Math.abs(d.area(1) - 7.853982e-7) < 1e-12);
});

test('2 A through 1 mm of copper gives a current density of 2.546e6 A per square metre', () => {
  const r = d.drift(2, 1, 8.5e28, 1);
  assert.ok(Math.abs(r.currentDensity - 2546479) < 1);
});

test('the electrons drift at 0.187 mm per second', () => {
  const r = d.drift(2, 1, 8.5e28, 1);
  assert.ok(Math.abs(r.driftVelocity - 1.86987e-4) < 1e-9);
  assert.ok(Math.abs(r.driftMmPerS - 0.186987) < 1e-5);
});

test('one electron needs about an hour and a half to cross a metre of that wire', () => {
  const r = d.drift(2, 1, 8.5e28, 1);
  assert.ok(Math.abs(r.travelTimeS - 5347.97) < 0.1);
});

test('twice the current means twice the drift velocity', () => {
  const one = d.drift(2, 1, 8.5e28, 1);
  const two = d.drift(4, 1, 8.5e28, 1);
  assert.ok(Math.abs(two.driftVelocity / one.driftVelocity - 2) < 1e-12);
});

test('half the diameter gives four times the current density and four times the drift', () => {
  const wide = d.drift(2, 1, 8.5e28, 1);
  const thin = d.drift(2, 0.5, 8.5e28, 1);
  assert.ok(Math.abs(thin.currentDensity / wide.currentDensity - 4) < 1e-9);
  assert.ok(Math.abs(thin.driftVelocity / wide.driftVelocity - 4) < 1e-9);
});

test('a metal with fewer carriers per cubic metre drifts faster at the same current', () => {
  const copper = d.drift(2, 1, 8.5e28, 1);
  const silver = d.drift(2, 1, 5.9e28, 1);
  assert.ok(silver.driftVelocity > copper.driftVelocity);
  assert.ok(Math.abs(silver.driftVelocity / copper.driftVelocity - 8.5 / 5.9) < 1e-9);
});

test('a current density on its own gives the drift velocity back', () => {
  const r = d.drift(2, 1, 8.5e28, 1);
  const back = d.fromDensity(r.currentDensity, 8.5e28);
  assert.ok(Math.abs(back.driftVelocity - r.driftVelocity) < 1e-15);
});

test('the wire and the current are refused when they make no sense', () => {
  assert.throws(() => d.area(0), /above zero/);
  assert.throws(() => d.area(-1), /above zero/);
  assert.throws(() => d.area(60), /busbar/);
  assert.throws(() => d.drift(-1, 1, 8.5e28), /cannot be negative/);
  assert.throws(() => d.drift(2, 1, 0), /above zero/);
  assert.throws(() => d.drift(2, 1, 8.5e28, -1), /distance cannot be negative/);
  assert.throws(() => d.drift('abc', 1, 8.5e28), /must be a number/);
  assert.throws(() => d.fromDensity(-5, 8.5e28), /cannot be negative/);
});

test('the material table gives every metal at 2 A and 1 mm', () => {
  const rows = d.materials();
  assert.equal(rows.length, 3);
  assert.equal(rows[0].key, 'copper');
  rows.forEach((row) => {
    assert.ok(row.driftVelocity > 0);
    assert.ok(row.travelTimeS > 0);
    assert.ok(row.numberDensity > 1e28);
  });
});

test('the library defines its global in a bare context with no module object', () => {
  const source = readFileSync(path.join(root, 'lib.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  assert.equal(typeof sandbox.globalThis.DriftVelocity.drift, 'function');
  assert.ok(Math.abs(sandbox.globalThis.DriftVelocity.area(1) - 7.853982e-7) < 1e-12);
});

test('the page loads the same library the tests run and holds no second copy of the maths', () => {
  const page = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d{8}"><\/script>/);
  assert.match(page, /DriftVelocity\.drift/);
  assert.match(page, /DriftVelocity\.materials/);
  assert.doesNotMatch(page, /8\.5e28/);
});
