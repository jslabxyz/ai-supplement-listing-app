import OpenAI from 'openai';
import { convertTextForMarketplace, getMarketplaceTerminology, MARKETPLACES } from '../language/marketplaceLanguage.js';
import { validateListing } from '../compliance/validator.js';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true // Note: In production, use a backend proxy
});

// Real AI service using OpenAI
const aiService = async (formData, marketplace) => {
  const terminology = getMarketplaceTerminology(marketplace);
  const isUK = marketplace === MARKETPLACES.UK;
  
  const systemPrompt = `You are an expert Amazon supplement listing writer specializing in FDA/MHRA compliant content.

IMPORTANT COMPLIANCE RULES:
- NEVER use disease claims: "cure", "treat", "diagnose", "prevent disease", "heal"
- NEVER claim FDA approval: "FDA approved", "FDA endorsed"
- NEVER use exaggerated claims: "miracle", "guaranteed", "100% effective", "instant"
- NEVER mention specific diseases: cancer, diabetes, COVID, etc.
- ALWAYS use structure/function language: "supports", "may help maintain", "formulated to support"
- Follow ${isUK ? 'MHRA' : 'FDA'} supplement marketing guidelines
- Use ${isUK ? 'British' : 'American'} English spelling

Amazon Format Requirements:
- Title: Max 200 characters, include brand, product name, key ingredient, count, form
- Bullet Points: Exactly 5 bullets, max 250 characters each
- Description: Max 2000 characters, include benefits, ingredients, quality assurance

Your response must be valid JSON with this structure:
{
  "title": "string",
  "bulletPoints": ["string", "string", "string", "string", "string"],
  "description": "string"
}`;

  const userPrompt = `Generate an Amazon supplement listing for ${marketplace === MARKETPLACES.US ? 'Amazon.com (US)' : 'Amazon.co.uk (UK)'}:

Product Details:
- Brand: ${formData.brand}
- Product Name: ${formData.productName}
- Category: ${formData.category}
- Form: ${formData.supplementForm}
- Key Ingredients: ${formData.keyIngredients || 'N/A'}
- Serving Size: ${formData.servingSize || 'N/A'}
- Servings Per Container: ${formData.servingsPerContainer || 'N/A'}
- Primary Benefits: ${formData.primaryBenefits || 'N/A'}
- Target Audience: ${formData.targetAudience || 'General wellness'}
- Certifications: ${formData.certifications || 'None'}
- Ingredients List: ${formData.ingredientsList || 'N/A'}

Generate compliant, optimized content that follows all compliance rules and Amazon format requirements.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });
    
    const content = JSON.parse(completion.choices[0].message.content);
    
    // Convert content to marketplace-specific language
    return {
      title: convertTextForMarketplace(content.title, marketplace).substring(0, 200),
      bulletPoints: content.bulletPoints.map(bullet => 
        convertTextForMarketplace(bullet, marketplace).substring(0, 250)
      ),
      description: convertTextForMarketplace(content.description, marketplace).substring(0, 2000)
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    // Fallback to rule-based generation
    return {
      title: generateSupplementTitle(formData, marketplace, terminology),
      bulletPoints: generateBulletPoints(formData, marketplace, terminology),
      description: generateDescription(formData, marketplace, terminology)
    };
  }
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
    // Generate content using OpenAI AI service
    const content = await aiService(formData, marketplace);
    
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
        compliance: validation.overall,
        aiGenerated: true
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