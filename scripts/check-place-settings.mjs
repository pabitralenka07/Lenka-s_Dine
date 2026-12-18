/**
 * Validates that no two items on any table overlap and no item overhangs the table edge.
 * Run via: npm run check:settings
 */
import { TABLE_SPECS, computePlaceSettingsLayout } from '../src/scene/furniture.js';

let failures = 0;

for (const table of TABLE_SPECS) {
  if (table.isBar) continue;
  const { centerLamp, items } = computePlaceSettingsLayout(table.radius, table.seats);
  const circles = [{ label: 'centerLamp', ...centerLamp }];

  for (const s of items) {
    circles.push({ label: `seat${s.seatIndex}.plate`, ...s.plate });
    circles.push({ label: `seat${s.seatIndex}.glass`, ...s.glass });
    circles.push({ label: `seat${s.seatIndex}.fork`, ...s.fork });
    circles.push({ label: `seat${s.seatIndex}.knife`, ...s.knife });
  }

  for (const c of circles) {
    const edgeDist = Math.hypot(c.x, c.z) + c.r;
    if (edgeDist > table.radius + 1e-6) {
      console.error(
        `OVERHANG on Table ${table.id} (r=${table.radius}): ${c.label} reaches ${edgeDist.toFixed(3)}m`
      );
      failures++;
    }
  }

  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      const a = circles[i];
      const b = circles[j];
      const dist = Math.hypot(a.x - b.x, a.z - b.z);
      if (dist < a.r + b.r - 1e-6) {
        console.error(
          `OVERLAP on Table ${table.id}: ${a.label} and ${b.label} (dist=${dist.toFixed(3)}m < ${(a.r + b.r).toFixed(3)}m)`
        );
        failures++;
      }
    }
  }
}

if (failures > 0) {
  console.error(`Place-settings check FAILED with ${failures} issue(s).`);
  process.exit(1);
}
console.log(`Place-settings check PASSED across ${TABLE_SPECS.filter((t) => !t.isBar).length} dining tables.`);
