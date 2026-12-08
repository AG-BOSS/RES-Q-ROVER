/** Single mission-clock format used by every panel: T+MM:SS (floored). */
export function formatMissionClock(elapsedSeconds: number): string {
  const total = Math.floor(elapsedSeconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
