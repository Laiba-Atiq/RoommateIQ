// Stable, readable key number, e.g. "RIQ 4821 0071"
export const keyNumber = (id) => {
  let h = 2166136261; // FNV-1a, so similar ids still get very different numbers
  for (const ch of `roommateiq:${id}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const n = String(h % 100000000).padStart(8, '0');
  return `RIQ ${n.slice(0, 4)} ${n.slice(4)}`;
};
