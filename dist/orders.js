export const LIMIT = 20;
export function restore(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const count = Number.isInteger(s.count) && s.count >= 0 && s.count <= LIMIT ? s.count : 0;
  return { count, total: Number.isSafeInteger(s.total) && s.total >= count ? s.total : count,
    phase: count === LIMIT ? 'complete' : ['outside', 'hungry', 'fed'].includes(s.phase) ? s.phase : 'outside',
    sound: s.sound !== false, scene: s.scene === 'sunset' ? 'sunset' : 'day' };
}
export function advance(state, action) {
  if (state.count >= LIMIT) return false;
  if (action === 'pen' && state.phase === 'outside') state.phase = 'hungry';
  else if (action === 'feed' && state.phase === 'hungry') state.phase = 'fed';
  else if (action === 'pet' && state.phase === 'fed') {
    state.count++;
    state.total++;
    state.phase = state.count === LIMIT ? 'complete' : 'outside';
  } else return false;
  return true;
}
export function insidePen(x, y, rect, padding = 16) {
  return x >= rect.left - padding && x <= rect.right + padding && y >= rect.top - padding && y <= rect.bottom + padding;
}
