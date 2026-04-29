export const SUBSPECIALTIES = [
  'primary-immunodeficiency',
  'drug-allergy',
  'food-allergy',
  'anaphylaxis',
  'urticaria-angioedema',
  'atopic-dermatitis',
  'rhinitis',
  'immunotherapy-biologics',
];

export const SUBSPECIALTY_LABELS = {
  'primary-immunodeficiency': 'Primary Immunodeficiency',
  'drug-allergy': 'Drug Allergy',
  'food-allergy': 'Food Allergy',
  'anaphylaxis': 'Anaphylaxis',
  'urticaria-angioedema': 'Urticaria & Angioedema',
  'atopic-dermatitis': 'Atopic Dermatitis',
  'rhinitis': 'Rhinitis',
  'immunotherapy-biologics': 'Immunotherapy & Biologics',
};

export const MESH = {
  'primary-immunodeficiency': '("Primary Immunodeficiency Diseases"[Mesh] OR "immunologic deficiency syndromes"[Mesh])',
  'drug-allergy': '"Drug Hypersensitivity"[Mesh]',
  'food-allergy': '"Food Hypersensitivity"[Mesh]',
  'anaphylaxis': '"Anaphylaxis"[Mesh]',
  'urticaria-angioedema': '("Urticaria"[Mesh] OR "Angioedema"[Mesh])',
  'atopic-dermatitis': '"Dermatitis, Atopic"[Mesh]',
  'rhinitis': '"Rhinitis"[Mesh]',
  'immunotherapy-biologics': '("Immunotherapy"[Mesh] OR "Biological Products"[Mesh])',
};

export const JOURNALS = [
  { name: 'Journal of Allergy and Clinical Immunology', ta: 'J Allergy Clin Immunol', weight: 0.95 },
  { name: 'Allergy', ta: 'Allergy', weight: 0.9 },
  { name: 'Clinical & Experimental Allergy', ta: 'Clin Exp Allergy', weight: 0.85 },
  { name: 'Clinical & Experimental Immunology', ta: 'Clin Exp Immunol', weight: 0.8 },
];

export const SLOTS = [
  { day: 'Monday', time: 'Morning', minutes: 30 },
  { day: 'Wednesday', time: 'Afternoon', minutes: 25 },
  { day: 'Friday', time: 'Morning', minutes: 20 },
];

export const PRIORITY_WEIGHTS = {
  guideline: 1.0,
  'society-statement': 0.85,
  'landmark-article': 0.75,
  'journal-article': 0.55,
};

export const TYPE_LABELS = {
  guideline: 'Guideline',
  'society-statement': 'Society Statement',
  'landmark-article': 'Landmark Article',
  'journal-article': 'Article',
};

export const DEFAULTS = {
  format: 'markdown',
  maxItems: 10,
  lookbackDays: 7,
  cacheTtlMs: 24 * 60 * 60 * 1000,
  timezone: process.env.TZ || 'Asia/Kuwait',
  pubmedRateLimitMs: 350,
};
