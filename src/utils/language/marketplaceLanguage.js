// Language switching utility for US/UK marketplaces
export const MARKETPLACES = {
  US: 'US',
  UK: 'UK'
};

// Spelling conversions between US and UK English
export const spellingConversions = {
  // US -> UK conversions
  US_TO_UK: {
    'flavor': 'flavour',
    'color': 'colour',
    'fiber': 'fibre',
    'center': 'centre',
    'optimize': 'optimise',
    'maximize': 'maximise',
    'minimize': 'minimise',
    'recognize': 'recognise',
    'capsule': 'capsule', // Same
    'tablet': 'tablet',   // Same
    'vitamin': 'vitamin', // Same
    'mineral': 'mineral'  // Same
  },
  
  // UK -> US conversions (reverse mapping)
  UK_TO_US: {
    'flavour': 'flavor',
    'colour': 'color',
    'fibre': 'fiber',
    'centre': 'center',
    'optimise': 'optimize',
    'maximise': 'maximize',
    'minimise': 'minimize',
    'recognise': 'recognize'
  }
};

// Supplement-specific terminology by marketplace
export const supplementTerminology = {
  US: {
    regulatoryBody: 'FDA',
    guidelines: 'FDA guidelines',
    servingSize: 'serving size',
    dailyValue: 'Daily Value (DV)',
    manufacturedIn: 'Manufactured in USA',
    gmpCertified: 'GMP certified facility',
    thirdPartyTested: 'Third-party tested'
  },
  UK: {
    regulatoryBody: 'MHRA',
    guidelines: 'MHRA guidelines', 
    servingSize: 'serving size',
    dailyValue: 'Nutrient Reference Value (NRV)',
    manufacturedIn: 'Manufactured in UK',
    gmpCertified: 'GMP certified facility',
    thirdPartyTested: 'Third-party tested'
  }
};

// Convert text based on marketplace
export const convertTextForMarketplace = (text, targetMarketplace) => {
  if (!text || typeof text !== 'string') return text;
  
  let convertedText = text;
  const conversions = targetMarketplace === MARKETPLACES.UK 
    ? spellingConversions.US_TO_UK 
    : spellingConversions.UK_TO_US;

  // Apply spelling conversions
  Object.keys(conversions).forEach(sourceWord => {
    const targetWord = conversions[sourceWord];
    const regex = new RegExp(`\\b${sourceWord}\\b`, 'gi');
    convertedText = convertedText.replace(regex, targetWord);
  });

  return convertedText;
};

// Get marketplace-specific terminology
export const getMarketplaceTerminology = (marketplace) => {
  return supplementTerminology[marketplace] || supplementTerminology.US;
};

// Validate marketplace selection
export const isValidMarketplace = (marketplace) => {
  return Object.values(MARKETPLACES).includes(marketplace);
};