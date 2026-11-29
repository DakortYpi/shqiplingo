export interface IntroSoundCard {
  letter: string;
  tip: string;
  exampleSq: string;
  exampleDe: string;
}

export interface IntroWordCard {
  sq: string;
  de: string;
  phonetic: string;
}

export const INTRO_SOUNDS: IntroSoundCard[] = [
  {
    letter: 'Ë / ë',
    tip: 'Kurzes „e“ wie in bitte (am Wortende meist stumm)',
    exampleSq: 'Mirë',
    exampleDe: 'gut',
  },
  {
    letter: 'Ç / ç',
    tip: 'Wie „tsch“ in Tschüss',
    exampleSq: 'Çfarë',
    exampleDe: 'was',
  },
  {
    letter: 'Sh / sh',
    tip: 'Wie „sch“ in Schule',
    exampleSq: 'Shumë',
    exampleDe: 'sehr / viel',
  },
  {
    letter: 'Xh / xh',
    tip: 'Wie „dsch“ in Dschungel',
    exampleSq: 'Xhaxha',
    exampleDe: 'Onkel',
  },
];

export const INTRO_FIRST_WORDS: IntroWordCard[] = [
  { sq: 'Përshëndetje', de: 'Hallo / Guten Tag', phonetic: 'pör-schön-de-tje' },
  { sq: 'Faleminderit', de: 'Danke', phonetic: 'fa-le-min-de-rit' },
  { sq: 'Po / Jo', de: 'Ja / Nein', phonetic: 'po / jo' },
];

export const INTRO_QUIZ = {
  question: 'Kurzer Check: Was heißt „Danke“ auf Albanisch?',
  options: ['Përshëndetje', 'Faleminderit', 'Mirë'],
  correctIndex: 1,
};
