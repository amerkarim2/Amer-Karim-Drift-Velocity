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
      throw new TypeError(name + ' لازم يكون رقم');
    }
    return n;
  }

  function area(diameterMm) {
    var d = num(diameterMm, 'قطر السلك');
    if (d <= 0) {
      throw new Error('قطر السلك لازم يكون أكبر من صفر');
    }
    if (d > 50) {
      throw new Error('ده فوق 50 مم، وده قضيب تغذية مش سلك معمل');
    }
    var r = (d / 1000) / 2;
    return Math.PI * r * r;
  }

  function checkCurrent(current) {
    var i = num(current, 'التيار');
    if (i < 0) {
      throw new Error('التيار مينفعش يكون سالب');
    }
    return i;
  }

  function checkDensity(n) {
    var density = num(n, 'عدد حاملات الشحنة');
    if (density <= 0) {
      throw new Error('عدد حاملات الشحنة لازم يكون أكبر من صفر');
    }
    return density;
  }

  function drift(currentA, diameterMm, n, distanceM) {
    var i = checkCurrent(currentA);
    var density = checkDensity(n);
    var a = area(diameterMm);
    var j = i / a;
    var v = j / (density * E);
    var distance = distanceM === undefined ? 1 : num(distanceM, 'المسافة');
    if (distance < 0) {
      throw new Error('المسافة مينفعش تكون سالبة');
    }
    return {
      currentA: i,
      diameterMm: num(diameterMm, 'قطر السلك'),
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
    var j = num(currentDensity, 'كثافة التيار');
    if (j < 0) {
      throw new Error('كثافة التيار مينفعش تكون سالبة');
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
