import { MascotLimit, MascotMood } from '../models/mascot.model';

export function summarizeLimits(items: readonly MascotLimit[]) {
  const limited = items.filter((item) => item.progress.limit > 0);
  const total = limited.length;
  const warnings = limited.filter((item) => item.metrics.status === 'warning').length;
  const reached = limited.filter((item) => item.metrics.status === 'exceeded').length;
  const normal = total - warnings - reached;
  const active = limited.some((item) => item.progress.consumed > 0);
  const belowHalf = limited.every((item) => item.metrics.percentage < 50);
  let mood: MascotMood = 'happy';
  if (!active) mood = 'sleeping';
  else if (reached > 1) mood = 'sad';
  else if (reached) mood = 'worried';
  else if (warnings) mood = 'attentive';
  else if (belowHalf) mood = 'excited';

  return { mood, total, normal, warnings, reached };
}
