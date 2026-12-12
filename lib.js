/* Amer Karim - Drift Velocity
 * How fast the electrons actually move in a wire: the drift velocity from the
 * current, the area and the number density of the material, the current density,
 * and how long one electron takes to cross a metre of it. No DOM.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) {
    module.exports = factory();
  } else {
    root.DriftVelocity = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var E = 1.602176634e-19;

  var MATERIALS = [
    { key: 'copper', label: 'نحاس', n: 8.5e28 },
    { key: 'silver', label: 'فضة', n: 5.9e28 },
    { key: 'aluminium', label: 'ألومنيوم', n: 6.0e28 }
  ];

  function num(value, name) {
    var n = typeof value === 'string' ? Number(value) : value;
    if (typeof n !== 'number' || !isFinite(n)) {
      throw new TypeError(name + ' must be a number');
    }
    return n;
  }

  function area(diameterMm) {
    var d = num(diameterMm, 'the wire diameter');
    if (d <= 0) {
      throw new Error('The wire diameter must be above zero');
    }
    if (d > 50) {
      throw new Error('That is over 50 mm across, which is a busbar rather than a lab wire');
    }
    var r = (d / 1000) / 2;
    return Math.PI * r * r;
  }

  function checkCurrent(current) {
    var i = num(current, 'the current');
    if (i < 0) {
      throw new Error('The current cannot be negative');
    }
    return i;
  }

  function checkDensity(n) {
    var density = num(n, 'the number density');
    if (density <= 0) {
      throw new Error('The number density of charge carriers must be above zero');
    }
    return density;
  }

  function drift(currentA, diameterMm, n, distanceM) {
    var i = checkCurrent(currentA);
    var density = checkDensity(n);
    var a = area(diameterMm);
    var j = i / a;
    var v = j / (density * E);
    var distance = distanceM === undefined ? 1 : num(distanceM, 'the distance');
    if (distance < 0) {
      throw new Error('The distance cannot be negative');
    }
    return {
      currentA: i,
      diameterMm: num(diameterMm, 'the wire diameter'),
      numberDensity: density,
      areaM2: a,
      areaMm2: a * 1e6,
      currentDensity: j,
      driftVelocity: v,
      driftMmPerS: v * 1000,
      travelTimeS: v > 0 ? distance / v : Infinity,
      distanceM: distance,
      carriersPerMetre: density * a
    };
  }

  function fromDensity(currentDensity, n) {
    var j = num(currentDensity, 'the current density');
    if (j < 0) {
      throw new Error('The current density cannot be negative');
    }
    var density = checkDensity(n);
    return {
      currentDensity: j,
      numberDensity: density,
      driftVelocity: j / (density * E)
    };
  }

  function materials() {
    return MATERIALS.map(function (m) {
      var row = drift(2, 1, m.n, 1);
      return {
        key: m.key,
        label: m.label,
        numberDensity: m.n,
        driftVelocity: row.driftVelocity,
        travelTimeS: row.travelTimeS
      };
    });
  }

  return {
    elementaryCharge: E,
    materials: materials,
    materialList: MATERIALS,
    area: area,
    drift: drift,
    fromDensity: fromDensity
  };
});
