import React from 'react';
import { DEFAULT_GARDEN_MIX, PLANT_TYPES, distributePoints, slotGrowth } from '@/lib/garden';

// The garden itself, drawn as a small landscape: trees at the back, shrubs in
// front of them, then flowers and herbs, with a tiny wildflower for every moment
// kept. How much of each there is comes from the member's own mix, so the plot
// is a picture of the garden they chose, not a single fixed scene.
const GROUND_Y = 150;

// Illustration colours are fixed brand hues (the app's teal → coral → gold) so
// the garden stays vivid and readable on both the light and the dark surface.
const C = {
  leafDeep: '#14524F',
  leafMid: '#2C7A6A',
  leafFresh: '#5FA35E',
  leafLight: '#9CC46B',
  trunk: '#8B5A3C',
  trunkDark: '#6A4229',
  blossom: '#F2B8B5',
  coral: '#D2606B',
  gold: '#E0A83C',
  goldDeep: '#B4761E',
  lavender: '#9B7FC4',
  cream: '#FBF3E6',
  soil: '#C6AE92',
};

const SLOTS = {
  trees: [
    { x: 160, scale: 1 },
    { x: 84, scale: 0.9 },
    { x: 236, scale: 0.92 },
  ],
  shrubs: [
    { x: 36, scale: 1 },
    { x: 112, scale: 0.85 },
    { x: 208, scale: 0.85 },
    { x: 284, scale: 1 },
  ],
  flowers: [
    { x: 24, scale: 1 },
    { x: 62, scale: 0.85 },
    { x: 96, scale: 1 },
    { x: 190, scale: 0.9 },
    { x: 226, scale: 1 },
    { x: 296, scale: 0.85 },
  ],
  herbs: [
    { x: 46, scale: 1 },
    { x: 78, scale: 0.8 },
    { x: 144, scale: 1.1 },
    { x: 176, scale: 0.9 },
    { x: 262, scale: 1 },
  ],
};

// Leaf clusters as fractions of the canopy radius: [dx, dy, size]. More of them
// appear as the tree fills out, which is what makes it look fuller, not just
// bigger.
const LEAF = [
  [0, 0.05, 0.72],
  [-0.52, -0.08, 0.58],
  [0.52, -0.05, 0.58],
  [-0.3, 0.34, 0.52],
  [0.3, 0.36, 0.5],
  [0, -0.52, 0.6],
  [-0.66, 0.24, 0.42],
  [0.66, 0.26, 0.42],
  [0.04, -0.9, 0.42],
];

const MEMORY_SPOTS = [
  [30, 0.9], [54, 1.1], [88, 0.8], [122, 1.05], [150, 0.85], [178, 1.1],
  [204, 0.85], [232, 1.05], [262, 0.9], [292, 1.1], [66, 1.0], [196, 1.0],
];

function Tree({ x, growth, scale = 1 }) {
  if (growth <= 0.02) return null;
  const h = (26 + growth * 64) * scale;
  const r = (10 + growth * 27) * scale;
  const w = (1.6 + growth * 3) * scale;
  const topY = GROUND_Y - h;
  const cy = topY - r * 0.1;
  const shown = Math.min(LEAF.length, 4 + Math.round(growth * 5));

  return (
    <g>
      <ellipse cx={x} cy={GROUND_Y + 1} rx={r * 0.8} ry={3 * scale} fill="#000000" opacity="0.07" />
      <path
        d={`M${x},${topY + h * 0.32} L${x - r * 0.55},${cy + r * 0.18} M${x},${topY + h * 0.26} L${x + r * 0.5},${cy + r * 0.1}`}
        stroke={C.trunkDark}
        strokeWidth={(1 + growth * 1.6) * scale}
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />
      <path
        d={`M${x - w},${GROUND_Y} C${x - w * 0.8},${GROUND_Y - h * 0.45} ${x - w * 0.5},${GROUND_Y - h * 0.75} ${x - w * 0.3},${topY} L${x + w * 0.3},${topY} C${x + w * 0.5},${GROUND_Y - h * 0.75} ${x + w * 0.8},${GROUND_Y - h * 0.45} ${x + w},${GROUND_Y} Z`}
        fill={C.trunk}
      />
      <path
        d={`M${x + w * 0.55},${GROUND_Y} C${x + w * 0.5},${GROUND_Y - h * 0.45} ${x + w * 0.35},${GROUND_Y - h * 0.75} ${x + w * 0.2},${topY}`}
        stroke={C.trunkDark}
        strokeWidth={w * 0.5}
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />

      <ellipse cx={x} cy={cy} rx={r} ry={r * 0.9} fill={C.leafDeep} />
      {LEAF.slice(0, shown).map(([dx, dy, s], i) => (
        <ellipse
          key={i}
          cx={x + dx * r}
          cy={cy + dy * r}
          rx={r * s}
          ry={r * s * 0.88}
          fill={i % 3 === 1 ? C.leafFresh : C.leafMid}
          opacity={i % 3 === 1 ? 0.88 : 0.96}
        />
      ))}
      <ellipse cx={x - r * 0.28} cy={cy - r * 0.46} rx={r * 0.42} ry={r * 0.3} fill={C.leafLight} opacity="0.5" />

      {growth > 0.45 && (
        <>
          <circle cx={x - r * 0.42} cy={cy - r * 0.42} r={r * 0.09} fill={C.blossom} />
          <circle cx={x + r * 0.46} cy={cy - r * 0.16} r={r * 0.08} fill={C.blossom} />
          <circle cx={x - r * 0.04} cy={cy + r * 0.44} r={r * 0.075} fill={C.coral} />
          <circle cx={x + r * 0.18} cy={cy - r * 0.74} r={r * 0.065} fill={C.blossom} />
        </>
      )}
      {growth > 0.8 && (
        <>
          <circle cx={x + r * 0.22} cy={cy - r * 0.95} r={r * 0.07} fill={C.gold} />
          <circle cx={x - r * 0.62} cy={cy + r * 0.06} r={r * 0.06} fill={C.gold} />
          <circle cx={x + r * 0.56} cy={cy + r * 0.3} r={r * 0.055} fill={C.goldDeep} />
        </>
      )}
    </g>
  );
}

function Shrub({ x, growth, scale = 1 }) {
  if (growth <= 0.02) return null;
  const w = (9 + growth * 16) * scale;
  const h = (6 + growth * 13) * scale;
  const cy = GROUND_Y - h * 0.55;
  return (
    <g>
      <ellipse cx={x} cy={GROUND_Y} rx={w * 0.95} ry={3 * scale} fill="#000000" opacity="0.06" />
      <ellipse cx={x} cy={cy} rx={w} ry={h} fill={C.leafDeep} />
      <ellipse cx={x - w * 0.34} cy={cy - h * 0.16} rx={w * 0.64} ry={h * 0.82} fill={C.leafMid} />
      <ellipse cx={x + w * 0.36} cy={cy - h * 0.08} rx={w * 0.56} ry={h * 0.74} fill={C.leafFresh} opacity="0.9" />
      <ellipse cx={x - w * 0.12} cy={cy - h * 0.52} rx={w * 0.4} ry={h * 0.48} fill={C.leafLight} opacity="0.55" />
      {growth > 0.75 && (
        <>
          <circle cx={x - w * 0.45} cy={cy - h * 0.1} r={1.5 * scale} fill={C.coral} />
          <circle cx={x + w * 0.1} cy={cy + h * 0.3} r={1.4 * scale} fill={C.coral} />
          <circle cx={x + w * 0.52} cy={cy - h * 0.2} r={1.4 * scale} fill={C.coral} />
        </>
      )}
    </g>
  );
}

const BLOOMS = [
  { petal: C.blossom, center: C.gold },
  { petal: C.coral, center: C.goldDeep },
  { petal: C.lavender, center: C.cream },
  { petal: C.gold, center: C.trunkDark },
];

function Flower({ x, growth, scale = 1, variant = 0 }) {
  if (growth <= 0.02) return null;
  const h = (7 + growth * 17) * scale;
  const top = GROUND_Y - h;
  const bloom = BLOOMS[variant % BLOOMS.length];
  const petal = (1.5 + growth * 2.1) * scale;
  const open = growth > 0.45;
  const spike = variant === 2;

  return (
    <g>
      <path d={`M${x},${GROUND_Y} L${x},${top}`} stroke={C.leafMid} strokeWidth={1.1 * scale} strokeLinecap="round" />
      <ellipse cx={x - 2.4 * scale} cy={GROUND_Y - h * 0.45} rx={2.6 * scale} ry={1.2 * scale} fill={C.leafFresh} transform={`rotate(-28 ${x - 2.4 * scale} ${GROUND_Y - h * 0.45})`} />
      <ellipse cx={x + 2.4 * scale} cy={GROUND_Y - h * 0.62} rx={2.4 * scale} ry={1.1 * scale} fill={C.leafMid} transform={`rotate(26 ${x + 2.4 * scale} ${GROUND_Y - h * 0.62})`} />
      {open ? (
        spike ? (
          <>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={x + (i % 2 ? 1.1 : -1.1) * scale} cy={top - i * petal * 0.9} r={petal * 0.62} fill={bloom.petal} opacity={0.95 - i * 0.08} />
            ))}
            <circle cx={x} cy={top - petal * 3.4} r={petal * 0.5} fill={bloom.petal} />
          </>
        ) : (
          <>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const angle = (Math.PI / 3) * i;
              return (
                <circle
                  key={i}
                  cx={x + Math.cos(angle) * petal * 1.1}
                  cy={top + Math.sin(angle) * petal * 1.1}
                  r={petal * 0.66}
                  fill={bloom.petal}
                />
              );
            })}
            <circle cx={x} cy={top} r={petal * 0.62} fill={bloom.center} />
          </>
        )
      ) : (
        <ellipse cx={x} cy={top} rx={petal * 0.6} ry={petal * 0.85} fill={C.leafFresh} />
      )}
    </g>
  );
}

function Herb({ x, growth, scale = 1 }) {
  if (growth <= 0.02) return null;
  const h = (5 + growth * 14) * scale;
  const blades = [
    { dx: -4, h: 0.72, color: C.leafMid },
    { dx: -2, h: 0.94, color: C.leafFresh },
    { dx: 0, h: 1, color: C.leafLight },
    { dx: 2.2, h: 0.88, color: C.leafFresh },
    { dx: 4.2, h: 0.68, color: C.leafMid },
  ];
  return (
    <g>
      {blades.map((blade, i) => (
        <path
          key={i}
          d={`M${x},${GROUND_Y} Q${x + blade.dx * 0.5 * scale},${GROUND_Y - h * blade.h * 0.6} ${x + blade.dx * scale},${GROUND_Y - h * blade.h}`}
          stroke={blade.color}
          strokeWidth={1.3 * scale}
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {growth > 0.7 && <circle cx={x + 1 * scale} cy={GROUND_Y - h * 0.98} r={1.3 * scale} fill={C.gold} />}
    </g>
  );
}

function Wildflower({ x, scale, color }) {
  return (
    <g>
      <path d={`M${x},${GROUND_Y} L${x},${GROUND_Y - 6 * scale}`} stroke={C.leafMid} strokeWidth="1" strokeLinecap="round" />
      <circle cx={x} cy={GROUND_Y - 6.5 * scale} r={1.6 * scale} fill={color} />
      <circle cx={x - 1.7 * scale} cy={GROUND_Y - 6.5 * scale} r={1.1 * scale} fill={color} opacity="0.85" />
      <circle cx={x + 1.7 * scale} cy={GROUND_Y - 6.5 * scale} r={1.1 * scale} fill={color} opacity="0.85" />
    </g>
  );
}

export default function GardenPlot({ points = 0, mix = DEFAULT_GARDEN_MIX, memories = 0, className = '' }) {
  const shared = distributePoints(points, mix);
  const costOf = (key) => PLANT_TYPES.find((type) => type.key === key)?.cost || 1;
  const wildflowers = Math.min(memories, MEMORY_SPOTS.length);
  const wildColors = [C.gold, C.blossom, C.coral, C.lavender];

  return (
    <svg viewBox="0 0 320 190" className={className} role="img" aria-label="Your care garden">
      <circle cx="272" cy="34" r="18" fill={C.gold} opacity="0.22" />
      <ellipse cx="160" cy={GROUND_Y + 9} rx="150" ry="14" fill={C.soil} opacity="0.4" />
      {[22, 58, 132, 188, 244, 300].map((gx) => (
        <path
          key={gx}
          d={`M${gx},${GROUND_Y} q2,-6 4,0 q2,-5 4,0`}
          stroke={C.leafFresh}
          strokeWidth="1.2"
          fill="none"
          opacity="0.5"
          strokeLinecap="round"
        />
      ))}

      {SLOTS.trees.map((slot, i) => (
        <Tree key={`t${i}`} x={slot.x} scale={slot.scale} growth={slotGrowth(shared.trees, i, costOf('trees'))} />
      ))}
      {SLOTS.shrubs.map((slot, i) => (
        <Shrub key={`s${i}`} x={slot.x} scale={slot.scale} growth={slotGrowth(shared.shrubs, i, costOf('shrubs'))} />
      ))}
      {SLOTS.flowers.map((slot, i) => (
        <Flower
          key={`f${i}`}
          x={slot.x}
          scale={slot.scale}
          variant={i}
          growth={slotGrowth(shared.flowers, i, costOf('flowers'))}
        />
      ))}
      {SLOTS.herbs.map((slot, i) => (
        <Herb key={`h${i}`} x={slot.x} scale={slot.scale} growth={slotGrowth(shared.herbs, i, costOf('herbs'))} />
      ))}
      {MEMORY_SPOTS.slice(0, wildflowers).map(([x, scale], i) => (
        <Wildflower key={`w${i}`} x={x} scale={scale} color={wildColors[i % wildColors.length]} />
      ))}
    </svg>
  );
}