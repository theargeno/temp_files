const SHIELDS = [
  { code: 'S1', length: 1.2 },
  { code: 'S2', length: 1.0 },
  { code: 'S3', length: 0.9 },
  { code: 'S4', length: 0.6 },
  { code: 'S5', length: 0.5 },
  { code: 'S6', length: 0.3 }
];

const SHIELD_HEIGHT = 0.6;

/**
 * Calculate a shield combination for one side length with minimal leftover.
 * Uses bounded search based on the small number of shield sizes.
 */
function pickShieldsForSide(sideLength) {
  const target = Math.max(sideLength, 0);
  const maxCounts = SHIELDS.map((shield) => Math.ceil(target / shield.length) + 3);

  let best = null;

  function search(index, currentLength, counts) {
    if (index === SHIELDS.length) {
      if (currentLength >= target) {
        const leftover = Number((currentLength - target).toFixed(6));
        const totalShields = counts.reduce((sum, n) => sum + n, 0);

        if (
          !best ||
          leftover < best.leftover ||
          (leftover === best.leftover && totalShields < best.totalShields)
        ) {
          best = { leftover, totalShields, counts: [...counts] };
        }
      }
      return;
    }

    const shield = SHIELDS[index];
    for (let n = 0; n <= maxCounts[index]; n += 1) {
      counts[index] = n;
      const nextLength = currentLength + n * shield.length;

      if (best && nextLength - target > best.leftover + 1.2) {
        continue;
      }

      search(index + 1, nextLength, counts);
    }
    counts[index] = 0;
  }

  search(0, 0, new Array(SHIELDS.length).fill(0));

  const result = {};
  SHIELDS.forEach((shield, idx) => {
    result[shield.code] = best ? best.counts[idx] : 0;
  });

  return result;
}

function sumShieldMaps(target, addition) {
  Object.keys(target).forEach((key) => {
    target[key] += addition[key] || 0;
  });
}

/**
 * Main business logic for opalubka calculation.
 */
function calculateOpalubka({ length, width, height, thickness, buffer }) {
  const perimeter = (length + width) * 2;
  const rows = Math.ceil(height / SHIELD_HEIGHT);

  const sides = [length, width, length, width];

  const shieldsPerRow = { S1: 0, S2: 0, S3: 0, S4: 0, S5: 0, S6: 0 };

  sides.forEach((side) => {
    const sideWithoutCornerAllowance = Math.max(side - 0.6, 0);
    const sideSelection = pickShieldsForSide(sideWithoutCornerAllowance);
    sumShieldMaps(shieldsPerRow, sideSelection);
  });

  const shields = { S1: 0, S2: 0, S3: 0, S4: 0, S5: 0, S6: 0 };
  Object.keys(shields).forEach((code) => {
    shields[code] = Math.ceil(shieldsPerRow[code] * rows * (1 + buffer / 100));
  });

  const cornersPerType = Math.ceil(4 * rows * (1 + buffer / 100));
  const corners = {
    C1: cornersPerType,
    C2: cornersPerType,
    C3: cornersPerType,
    C4: cornersPerType
  };

  const totalArea = Number((perimeter * height * (1 + buffer / 100)).toFixed(3));

  return {
    total_area: totalArea,
    shields,
    corners,
    rows
  };
}

module.exports = {
  calculateOpalubka,
  SHIELDS,
  SHIELD_HEIGHT
};
