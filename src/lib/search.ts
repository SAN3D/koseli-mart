// Romanized Nepali words customers type, mapped to the English words used in product names.
// Names that already contain the Nepali word in brackets, such as "Spinach (palungo)", match directly.
const romanized: Record<string, string> = {
  aalu: 'potato',
  alu: 'potato',
  tamatar: 'tomato',
  pyaj: 'onion',
  pyaaj: 'onion',
  palungo: 'spinach',
  dudh: 'milk',
  chamal: 'rice',
  bhat: 'rice',
  dal: 'lentil',
  anda: 'egg',
  kera: 'banana',
  amba: 'guava',
  naspati: 'pear',
  suntala: 'mandarin',
  makai: 'maize',
  gahu: 'wheat',
  khursani: 'chilli',
  ghyu: 'ghee',
  ghiu: 'ghee',
  tarkari: 'vegetable',
  sabji: 'vegetable',
  phal: 'fruit',
  chini: 'sugar',
  nun: 'salt',
  tel: 'oil',
  pani: 'water',
  saabun: 'soap',
};

// The typed word plus its English match, if we know one.
export function searchTerms(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (q === '') return [];
  const mapped = romanized[q];
  return mapped ? [q, mapped] : [q];
}
