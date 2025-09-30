// FDA/MHRA Prohibited Terms Database for Supplement Compliance
export const prohibitedTerms = {
  // Disease claims - absolutely prohibited
  diseaseClaims: [
    'cure', 'cures', 'curing', 'cured',
    'treat', 'treats', 'treating', 'treated', 'treatment',
    'diagnose', 'diagnosis', 'diagnostic',
    'prevent disease', 'prevents disease', 'disease prevention',
    'heal', 'heals', 'healing',
    'fix', 'fixes', 'repair',
    'eliminate', 'eliminates'
  ],

  // Misleading FDA approval claims
  fdaApprovalClaims: [
    'FDA approved',
    'FDA endorsed',
    'FDA recommended',
    'FDA certified',
    'government approved'
  ],

  // Exaggerated effectiveness claims
  exaggeratedClaims: [
    'miracle', 'miraculous',
    'guaranteed', 'guarantee',
    'instant', 'immediately',
    '100% effective',
    'breakthrough',
    'revolutionary cure',
    'secret formula'
  ],

  // Specific disease references
  specificDiseases: [
    'cancer', 'diabetes', 'alzheimer',
    'heart disease', 'arthritis', 'depression',
    'anxiety', 'insomnia', 'hypertension',
    'covid', 'coronavirus', 'pandemic'
  ]
};

// Compliant alternative terms
export const compliantAlternatives = {
  'cure': ['support', 'may help support'],
  'treat': ['support', 'may help maintain'],
  'heal': ['support natural recovery', 'may help support'],
  'prevent disease': ['support immune function', 'may help maintain'],
  'guaranteed': ['formulated to support', 'designed to help'],
  'FDA approved': ['manufactured in FDA registered facility', 'GMP certified'],
  'miracle': ['advanced formula', 'premium blend'],
  'instant': ['fast-acting', 'quick absorption']
};

// Check if text contains prohibited terms
export const checkProhibitedTerms = (text) => {
  const lowerText = text.toLowerCase();
  const violations = [];

  Object.keys(prohibitedTerms).forEach(category => {
    prohibitedTerms[category].forEach(term => {
      if (lowerText.includes(term.toLowerCase())) {
        violations.push({
          term,
          category,
          suggestion: compliantAlternatives[term] || ['consider more compliant language']
        });
      }
    });
  });

  return violations;
};