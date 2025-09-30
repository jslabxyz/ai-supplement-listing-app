import { checkProhibitedTerms } from '../../data/prohibitedTerms.js';

// Compliance severity levels
export const COMPLIANCE_LEVELS = {
  PASS: 'pass',
  WARNING: 'warning',
  FAIL: 'fail'
};

// Amazon supplement title requirements
const TITLE_MAX_LENGTH = 200;
const BULLET_MAX_LENGTH = 250;
const DESCRIPTION_MAX_LENGTH = 2000;

// Validate supplement title compliance
export const validateTitle = (title, marketplace = 'US') => {
  const violations = [];
  const warnings = [];
  
  // Check length
  if (title.length > TITLE_MAX_LENGTH) {
    violations.push({
      type: 'length',
      message: `Title exceeds ${TITLE_MAX_LENGTH} characters (${title.length})`
    });
  }
  
  // Check for prohibited terms
  const prohibitedCheck = checkProhibitedTerms(title);
  if (prohibitedCheck.length > 0) {
    violations.push(...prohibitedCheck.map(violation => ({
      type: 'prohibited_term',
      message: `Contains prohibited term: "${violation.term}"`,
      suggestion: violation.suggestion
    })));
  }
  
  // Check for required supplement keywords
  const supplementKeywords = ['vitamin', 'supplement', 'capsule', 'tablet', 'softgel', 'powder', 'gummy'];
  const hasSupplementKeyword = supplementKeywords.some(keyword => 
    title.toLowerCase().includes(keyword)
  );
  
  if (!hasSupplementKeyword) {
    warnings.push({
      type: 'missing_keyword',
      message: 'Consider including supplement form (capsules, tablets, etc.)'
    });
  }
  
  return {
    level: violations.length > 0 ? COMPLIANCE_LEVELS.FAIL : 
           warnings.length > 0 ? COMPLIANCE_LEVELS.WARNING : COMPLIANCE_LEVELS.PASS,
    violations,
    warnings,
    score: calculateComplianceScore(violations.length, warnings.length)
  };
};

// Validate bullet points compliance
export const validateBulletPoints = (bulletPoints, marketplace = 'US') => {
  const allViolations = [];
  const allWarnings = [];
  
  bulletPoints.forEach((bullet, index) => {
    // Check length
    if (bullet.length > BULLET_MAX_LENGTH) {
      allViolations.push({
        type: 'length',
        bulletIndex: index + 1,
        message: `Bullet ${index + 1} exceeds ${BULLET_MAX_LENGTH} characters (${bullet.length})`
      });
    }
    
    // Check for prohibited terms
    const prohibitedCheck = checkProhibitedTerms(bullet);
    if (prohibitedCheck.length > 0) {
      allViolations.push(...prohibitedCheck.map(violation => ({
        type: 'prohibited_term',
        bulletIndex: index + 1,
        message: `Bullet ${index + 1} contains prohibited term: "${violation.term}"`,
        suggestion: violation.suggestion
      })));
    }
    
    // Check for compliant language patterns
    const compliantPatterns = ['supports', 'may help', 'designed to', 'formulated to'];
    const hasCompliantLanguage = compliantPatterns.some(pattern => 
      bullet.toLowerCase().includes(pattern)
    );
    
    if (!hasCompliantLanguage) {
      allWarnings.push({
        type: 'language_compliance',
        bulletIndex: index + 1,
        message: `Bullet ${index + 1} could use more compliant language (supports, may help, etc.)`
      });
    }
  });
  
  return {
    level: allViolations.length > 0 ? COMPLIANCE_LEVELS.FAIL :
           allWarnings.length > 0 ? COMPLIANCE_LEVELS.WARNING : COMPLIANCE_LEVELS.PASS,
    violations: allViolations,
    warnings: allWarnings,
    score: calculateComplianceScore(allViolations.length, allWarnings.length)
  };
};

// Validate description compliance
export const validateDescription = (description, marketplace = 'US') => {
  const violations = [];
  const warnings = [];
  
  // Check length
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    violations.push({
      type: 'length',
      message: `Description exceeds ${DESCRIPTION_MAX_LENGTH} characters (${description.length})`
    });
  }
  
  // Check for prohibited terms
  const prohibitedCheck = checkProhibitedTerms(description);
  if (prohibitedCheck.length > 0) {
    violations.push(...prohibitedCheck.map(violation => ({
      type: 'prohibited_term',
      message: `Contains prohibited term: "${violation.term}"`,
      suggestion: violation.suggestion
    })));
  }
  
  // Check for supplement facts mention
  const hasSupplementFacts = description.toLowerCase().includes('supplement facts') ||
                           description.toLowerCase().includes('serving size') ||
                           description.toLowerCase().includes('ingredients');
  
  if (!hasSupplementFacts) {
    warnings.push({
      type: 'missing_supplement_info',
      message: 'Consider including supplement facts or ingredient information'
    });
  }
  
  return {
    level: violations.length > 0 ? COMPLIANCE_LEVELS.FAIL :
           warnings.length > 0 ? COMPLIANCE_LEVELS.WARNING : COMPLIANCE_LEVELS.PASS,
    violations,
    warnings,
    score: calculateComplianceScore(violations.length, warnings.length)
  };
};

// Calculate overall compliance score (0-100)
const calculateComplianceScore = (violationCount, warningCount) => {
  const maxScore = 100;
  const violationPenalty = 20; // -20 points per violation
  const warningPenalty = 5;    // -5 points per warning
  
  const score = maxScore - (violationCount * violationPenalty) - (warningCount * warningPenalty);
  return Math.max(0, score); // Don't go below 0
};

// Validate entire supplement listing
export const validateListing = (listingData, marketplace = 'US') => {
  const titleValidation = validateTitle(listingData.title || '', marketplace);
  const bulletValidation = validateBulletPoints(listingData.bulletPoints || [], marketplace);
  const descriptionValidation = validateDescription(listingData.description || '', marketplace);
  
  // Calculate overall compliance
  const totalViolations = titleValidation.violations.length + 
                         bulletValidation.violations.length + 
                         descriptionValidation.violations.length;
                         
  const totalWarnings = titleValidation.warnings.length + 
                       bulletValidation.warnings.length + 
                       descriptionValidation.warnings.length;
  
  const overallLevel = totalViolations > 0 ? COMPLIANCE_LEVELS.FAIL :
                      totalWarnings > 0 ? COMPLIANCE_LEVELS.WARNING : COMPLIANCE_LEVELS.PASS;
  
  return {
    overall: {
      level: overallLevel,
      score: calculateComplianceScore(totalViolations, totalWarnings),
      violationCount: totalViolations,
      warningCount: totalWarnings
    },
    title: titleValidation,
    bulletPoints: bulletValidation,
    description: descriptionValidation,
    readyForExport: overallLevel !== COMPLIANCE_LEVELS.FAIL
  };
};