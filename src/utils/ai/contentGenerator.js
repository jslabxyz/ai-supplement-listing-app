import { convertTextForMarketplace, getMarketplaceTerminology, MARKETPLACES } from '../language/marketplaceLanguage.js';
import { validateListing } from '../compliance/validator.js';

// Mock AI service - In production, this would connect to OpenAI, Claude, or another AI service
const mockAIService = async (prompt, marketplace, formData) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const terminology = getMarketplaceTerminology(marketplace);
  const isUK = marketplace === MARKETPLACES.UK;
  
  // Generate supplement-optimized content based on form data
  const title = generateSupplementTitle(formData, marketplace, terminology);
  const bulletPoints = generateBulletPoints(formData, marketplace, terminology);
  const description = generateDescription(formData, marketplace, terminology);
  
  return {
    title,
    bulletPoints,
    description
  };
};

// Generate compliant supplement title
const generateSupplementTitle = (formData, marketplace, terminology) => {
  const {
    brand,
    productName,
    supplementForm,
    servingsPerContainer,
    keyIngredients,
    certifications
  } = formData;
  
  // Amazon supplement title format: Brand + Product + Key Ingredients + Strength + Count + Form
  let title = `${brand} ${productName}`;
  
  // Add key ingredients if provided
  if (keyIngredients) {
    const mainIngredient = keyIngredients.split(',')[0]?.trim();
    if (mainIngredient && !title.toLowerCase().includes(mainIngredient.toLowerCase())) {
      title += ` with ${mainIngredient}`;
    }
  }
  
  // Add serving count and form
  if (servingsPerContainer) {
    title += ` - ${servingsPerContainer} ${supplementForm}`;
  } else {
    title += ` ${supplementForm}`;
  }
  
  // Add quality indicators
  if (certifications?.toLowerCase().includes('third-party')) {
    title += ` - Third-Party Tested`;
  }
  
  // Convert for marketplace language
  return convertTextForMarketplace(title, marketplace).substring(0, 200);
};

// Generate compliant bullet points
const generateBulletPoints = (formData, marketplace, terminology) => {
  const {
    primaryBenefits,
    servingSize,
    supplementForm,
    certifications,
    ingredientsList
  } = formData;
  
  const bullets = [];
  const isUK = marketplace === MARKETPLACES.UK;
  
  // Extract benefits and make them compliant
  if (primaryBenefits) {
    const benefits = primaryBenefits.split('\n')
      .filter(b => b.trim())
      .slice(0, 3); // Take first 3 benefits
    
    benefits.forEach(benefit => {
      let compliantBenefit = benefit.trim();
      
      // Make language FDA/MHRA compliant
      compliantBenefit = compliantBenefit
        .replace(/\b(cure|cures|treat|treats|heal|heals)\b/gi, 'support')
        .replace(/\b(prevent|prevents)\b/gi, 'may help maintain')
        .replace(/\b(guarantee|guaranteed)\b/gi, 'formulated to support');
      
      // Ensure compliant structure/function language
      if (!compliantBenefit.toLowerCase().match(/\b(support|may help|designed to|formulated to)\b/)) {
        compliantBenefit = `Supports ${compliantBenefit.toLowerCase()}`;
      }
      
      bullets.push(convertTextForMarketplace(compliantBenefit, marketplace));
    });
  }
  
  // Add serving information bullet
  if (servingSize) {
    const servingBullet = `Easy-to-take ${supplementForm} - ${servingSize} daily serving size for optimal ${isUK ? 'absorption' : 'absorption'}`;
    bullets.push(convertTextForMarketplace(servingBullet, marketplace));
  }
  
  // Add quality/manufacturing bullet
  if (certifications) {
    let qualityBullet = `Quality assured - ${certifications.toLowerCase().includes('gmp') ? 'GMP certified facility' : 'High-quality manufacturing'}`;
    
    if (certifications.toLowerCase().includes('third-party')) {
      qualityBullet += ' with third-party testing';
    }
    
    if (certifications.toLowerCase().includes('non-gmo')) {
      qualityBullet += ' and non-GMO ingredients';
    }
    
    bullets.push(convertTextForMarketplace(qualityBullet, marketplace));
  }
  
  // Ensure we have exactly 5 bullets (pad with generic ones if needed)
  while (bullets.length < 5) {
    const genericBullets = [
      `Premium ${supplementForm} designed for daily use and optimal ${isUK ? 'wellbeing' : 'wellness'}`,
      `Carefully ${isUK ? 'formulated' : 'formulated'} ingredients selected for quality and purity`,
      `Convenient ${supplementForm} format for easy integration into your daily routine`
    ];
    
    const nextBullet = genericBullets[bullets.length - (primaryBenefits ? primaryBenefits.split('\n').filter(b => b.trim()).length : 0)];
    if (nextBullet) {
      bullets.push(convertTextForMarketplace(nextBullet, marketplace));
    } else {
      break;
    }
  }
  
  return bullets.slice(0, 5).map(bullet => bullet.substring(0, 250));
};

// Generate compliant description
const generateDescription = (formData, marketplace, terminology) => {
  const {
    productName,
    brand,
    ingredientsList,
    supplementForm,
    servingSize,
    servingsPerContainer,
    primaryBenefits,
    targetAudience,
    certifications,
    category
  } = formData;
  
  const isUK = marketplace === MARKETPLACES.UK;
  
  let description = `Experience the ${isUK ? 'premium quality' : 'premium quality'} of ${brand} ${productName}. `;
  
  // Add category-specific introduction
  const categoryIntros = {
    vitamins: `Our carefully ${isUK ? 'formulated' : 'formulated'} vitamin supplement is designed to support your daily nutritional needs.`,
    herbal: `This traditional herbal supplement combines time-tested botanicals with modern quality standards.`,
    sports: `Specifically ${isUK ? 'formulated' : 'formulated'} for active individuals seeking to support their fitness goals.`,
    probiotics: `Advanced probiotic ${isUK ? 'formulation' : 'formulation'} designed to support digestive wellness.`,
    protein: `High-quality protein supplement crafted to support your daily protein requirements.`,
    specialty: `Specialized supplement ${isUK ? 'formulated' : 'formulated'} with targeted ingredients for specific wellness goals.`
  };
  
  description += categoryIntros[category] || categoryIntros.specialty;
  
  // Add ingredients information
  if (ingredientsList) {
    description += ` Each serving contains ${ingredientsList.toLowerCase()}.`;
  }
  
  // Add serving information
  if (servingSize && servingsPerContainer) {
    description += ` With ${servingsPerContainer} servings per container and a ${servingSize} serving size, `;
    description += `this supplement is designed for convenient daily use.`;
  }
  
  // Add benefits (ensuring compliance)
  if (primaryBenefits) {
    const benefits = primaryBenefits.split('\n').filter(b => b.trim()).slice(0, 2);
    if (benefits.length > 0) {
      description += ` This ${isUK ? 'formulation' : 'formulation'} may help support `;
      description += benefits.join(' and ').toLowerCase()
        .replace(/\b(cure|treat|heal)\b/g, 'support')
        .replace(/\b(prevent)\b/g, 'maintain');
      description += '.';
    }
  }
  
  // Add target audience
  if (targetAudience) {
    description += ` Suitable for ${targetAudience.toLowerCase()}.`;
  }
  
  // Add quality and certifications
  if (certifications) {
    description += ` Manufactured to high standards with ${certifications.toLowerCase()}`;
    if (certifications.toLowerCase().includes('gmp')) {
      description += ` in ${terminology.gmpCertified}`;
    }
    description += '.';
  }
  
  // Add call to action (compliant)
  description += ` Choose ${brand} for quality ${supplementForm} that support your ${isUK ? 'wellbeing' : 'wellness'} journey.`;
  
  return convertTextForMarketplace(description, marketplace).substring(0, 2000);
};

// Main content generation function
export const generateSupplementContent = async (formData, marketplace = 'US') => {
  try {
    // Generate content using mock AI service
    const content = await mockAIService('Generate supplement listing', marketplace, formData);
    
    // Validate generated content for compliance
    const validation = validateListing({
      title: content.title,
      bulletPoints: content.bulletPoints,
      description: content.description
    }, marketplace);
    
    return {
      success: true,
      content,
      validation,
      metadata: {
        marketplace,
        generatedAt: new Date().toISOString(),
        compliance: validation.overall
      }
    };
    
  } catch (error) {
    console.error('Content generation failed:', error);
    return {
      success: false,
      error: 'Failed to generate content. Please check your input and try again.',
      details: error.message
    };
  }
};

// Regenerate specific section with improved compliance
export const regenerateSection = async (section, originalContent, formData, marketplace = 'US') => {
  try {
    let newContent;
    const terminology = getMarketplaceTerminology(marketplace);
    
    switch (section) {
      case 'title':
        newContent = generateSupplementTitle(formData, marketplace, terminology);
        break;
      case 'bulletPoints':
        newContent = generateBulletPoints(formData, marketplace, terminology);
        break;
      case 'description':
        newContent = generateDescription(formData, marketplace, terminology);
        break;
      default:
        throw new Error(`Unknown section: ${section}`);
    }
    
    return {
      success: true,
      content: newContent,
      section
    };
    
  } catch (error) {
    console.error(`Failed to regenerate ${section}:`, error);
    return {
      success: false,
      error: `Failed to regenerate ${section}. Please try again.`,
      section
    };
  }
};