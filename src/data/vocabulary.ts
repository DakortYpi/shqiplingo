import { allUnits } from './lessons';

export interface VocabItem {
  id: string;
  sq: string;
  de: string;
  unitNumber: number;
  unitTitle: string;
  lessonId: string;
  important: boolean;
}

// Essential everyday Standard Albanian words & phrases
const IMPORTANT_SQ = new Set([
  'përshëndetje',
  'faleminderit',
  'ju lutem',
  'po',
  'jo',
  'mirë',
  'shumë mirë',
  'nuk kuptoj',
  'sa kushton?',
  'një kafe ekspres, ju lutem',
  'ujë pa gaz',
  'bukë',
  'djathë',
  'faturën, ju lutem',
  'ku është stacioni?',
  'flisni gjermanisht apo anglisht?',
  'besa',
  'një',
  'dy',
  'tre',
  'dhjetë',
  'njëqind',
  'leku',
  'kusuri',
]);

// Extra essential words guaranteed to be in "Wichtig" even if not in matching-pairs
const EXTRA_IMPORTANT: VocabItem[] = [
  { id: 'imp-po', sq: 'Po', de: 'Ja', unitNumber: 1, unitTitle: 'Grundlagen', lessonId: 'u1-l1', important: true },
  { id: 'imp-jo', sq: 'Jo', de: 'Nein', unitNumber: 1, unitTitle: 'Grundlagen', lessonId: 'u1-l1', important: true },
  { id: 'imp-ju-lutem', sq: 'Ju lutem', de: 'Bitte', unitNumber: 1, unitTitle: 'Grundlagen', lessonId: 'u1-l1', important: true },
  { id: 'imp-nuk-kuptoj', sq: 'Nuk kuptoj', de: 'Ich verstehe nicht', unitNumber: 1, unitTitle: 'Grundlagen', lessonId: 'u1-l2', important: true },
  { id: 'imp-sa-kushton', sq: 'Sa kushton?', de: 'Wie viel kostet das?', unitNumber: 5, unitTitle: 'Zahlen & Markt', lessonId: 'u5-l2', important: true },
];

export function getAllVocabulary(): VocabItem[] {
  const seen = new Set<string>();
  const items: VocabItem[] = [];

  for (const extra of EXTRA_IMPORTANT) {
    const key = extra.sq.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      items.push(extra);
    }
  }

  for (const unit of allUnits) {
    for (const lesson of unit.lessons) {
      for (const ex of lesson.exercises) {
        if (ex.type === 'matching-pairs' && ex.matchingPairs) {
          for (const pair of ex.matchingPairs) {
            const key = pair.sq.trim().toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              items.push({
                id: `${lesson.id}-${pair.id}`,
                sq: pair.sq.trim(),
                de: pair.de.trim(),
                unitNumber: unit.unitNumber,
                unitTitle: unit.title,
                lessonId: lesson.id,
                important: IMPORTANT_SQ.has(key),
              });
            }
          }
        }
      }
    }
  }

  return items;
}
