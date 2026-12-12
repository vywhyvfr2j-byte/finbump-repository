// The care garden's growth rules. Everything is derived from what the user has
// already done — nothing is stored and nothing ever decays: the garden only
// grows, so it can never read as a punishment on a screen someone opens while
// grieving.
export const CARE_STAGES = [
  { min: 0, label: 'A seed in the soil' },
  { min: 3, label: 'A first sprout' },
  { min: 10, label: 'A young sapling' },
  { min: 25, label: 'A growing tree' },
  { min: 60, label: 'A tree in flower' },
  { min: 120, label: 'A tree bearing fruit' },
  { min: 250, label: 'A full canopy' },
];

// A moment kept counts double: it takes longer than tapping an act, and the
// garden should show that.
export function carePoints(acts, memories) {
  return (acts || 0) + (memories || 0) * 2;
}

export function stageFor(points) {
  let index = 0;
  CARE_STAGES.forEach((stage, i) => {
    if (points >= stage.min) index = i;
  });
  const next = CARE_STAGES[index + 1];
  return {
    index,
    label: CARE_STAGES[index].label,
    nextAt: next ? next.min : null,
  };
}

// Continuous 0..1 so the tree grows smoothly instead of jumping at each
// threshold. Logarithmic, so the first few acts visibly change it and the
// hundredth doesn't need a thousand more to show.
export function growthFor(points) {
  if (!points || points <= 0) return 0;
  return Math.min(1, Math.log10(1 + points) / Math.log10(401));
}

// What the garden can be made of, and how many care points one of each takes to
// fill out. The member decides the split; the plot shows that split.
export const PLANT_TYPES = [
  { key: 'trees', label: 'Trees', cost: 250 },
  { key: 'shrubs', label: 'Shrubs', cost: 45 },
  { key: 'flowers', label: 'Flowers', cost: 12 },
  { key: 'herbs', label: 'Herbs', cost: 8 },
];

export const DEFAULT_GARDEN_MIX = { trees: 45, shrubs: 20, flowers: 25, herbs: 10 };

// Keeps every plant type present and the percentages adding up to 100.
export function normaliseMix(mix) {
  const source = mix || {};
  const keys = PLANT_TYPES.map((t) => t.key);
  const total = keys.reduce((sum, key) => sum + Math.max(0, Number(source[key]) || 0), 0);
  if (!total) return { ...DEFAULT_GARDEN_MIX };
  if (Math.abs(total - 100) < 0.5) {
    return keys.reduce((out, key) => ({ ...out, [key]: Math.round(Number(source[key]) || 0) }), {});
  }
  return keys.reduce(
    (out, key) => ({ ...out, [key]: Math.round(((Math.max(0, Number(source[key]) || 0)) / total) * 100) }),
    {}
  );
}

// Moving one slider keeps the whole mix at 100%: the other types give up (or
// take back) the difference in proportion to what they already had.
export function rebalanceMix(mix, key, nextValue) {
  const value = Math.max(0, Math.min(100, Math.round(Number(nextValue) || 0)));
  const others = PLANT_TYPES.map((t) => t.key).filter((k) => k !== key);
  const rest = 100 - value;
  const out = { ...mix, [key]: value };
  const oldSum = others.reduce((sum, k) => sum + Math.max(0, Number(mix?.[k]) || 0), 0);

  if (oldSum <= 0) {
    others.forEach((k, i) => {
      out[k] = Math.floor(rest / others.length) + (i < rest % others.length ? 1 : 0);
    });
    return out;
  }

  let assigned = 0;
  others.forEach((k) => {
    out[k] = Math.floor((Math.max(0, Number(mix?.[k]) || 0) / oldSum) * rest);
    assigned += out[k];
  });
  // Rounding leftovers go to the types that had the most, one point each.
  const bySize = [...others].sort((a, b) => out[b] - out[a]);
  let left = rest - assigned;
  let i = 0;
  while (left > 0) {
    out[bySize[i % bySize.length]] += 1;
    left -= 1;
    i += 1;
  }
  return out;
}

// Splits the member's care points across the plant types they chose.
export function distributePoints(points, mix) {
  const safe = normaliseMix(mix);
  const total = Math.max(0, points || 0);
  return PLANT_TYPES.reduce(
    (out, type) => ({ ...out, [type.key]: (total * safe[type.key]) / 100 }),
    {}
  );
}

// How far one plant of a type has come: each plant in a type fills before the
// next one starts, so a plot fills up left to right.
export function slotGrowth(typePoints, index, cost) {
  return Math.max(0, Math.min(1, ((typePoints || 0) - index * cost) / cost));
}