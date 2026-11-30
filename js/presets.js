// Training presets. Rep numbers are facts from "THE GIANT" by Geoff Neupert (ChasingStrength.com);
// the source PDF is kept locally in .local/ only (REQ-META-10). Sets/workSec/totalMin are never
// set by a preset: the user chooses them (REQ-PRESET-3).
// reps: number, or array = ladder (rungs cycle per set). progression: 'reps' (+1 rep/week) | 'none'.

export const CUSTOM = 'custom';

export const PRESETS = [
  { id: CUSTOM, name: 'Своя (+1 повтор в неделю)', progression: 'reps' },
  { id: 'giant-1.0', name: 'GIANT 1.0', progression: 'none', weeks: 4, next: 'giant-1.1', reps: [5, 6, 4] },
  { id: 'giant-1.1', name: 'GIANT 1.1', progression: 'none', weeks: 4, next: 'giant-1.2', reps: [6, 8, 7] },
  { id: 'giant-1.2', name: 'GIANT 1.2', progression: 'none', weeks: 4, next: 'giant-2.0', reps: [7, 9, 8] },
  { id: 'giant-2.0', name: 'GIANT 2.0 (лесенки)', progression: 'none', weeks: 4, next: null, reps: [[3, 4, 5], [3, 5, 7], [4, 6, 8]] },
  { id: 'giant-3.0', name: 'GIANT 3.0 (5RM)', progression: 'none', weeks: 4, next: 'giant-1.0', reps: [2, 3, 1] },
];

export const presetById = (id) => PRESETS.find((p) => p.id === id) ?? PRESETS[0];
