// URL Scraper utility for extracting supplement product information
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true // Note: In production, this should be done server-side
});

// Firecrawl API configuration
const FIRECRAWL_API_KEY = import.meta.env.VITE_FIRECRAWL_API_KEY;
const FIRECRAWL_API_URL = 'https://api.firecrawl.dev/v1';

/**
 * Scrape product data from a URL using Firecrawl API directly
 * @param {string} url - The product URL to scrape
 * @returns {Promise<Object>} Extracted product data
 */
export const scrapeProductFromURL = async (url) => {
  try {
    // Use Firecrawl API directly to scrape the URL
    const response = await fetch(`${FIRECRAWL_API_URL}/scrape`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${FIRECRAWL_API_KEY}`
      },
      body: JSON.stringify({
        url: url,
        formats: ['markdown'],
        onlyMainContent: true
      })
    });
    
    if (!response.ok) {
      throw new Error(`Firecrawl API error: ${response.status}`);
    }
    
    const scrapeResult = await response.json();
    
    if (!scrapeResult.success) {
      throw new Error('Failed to scrape URL');
    }
    
    // Get the markdown content (cleaner for AI analysis)
    const content = scrapeResult.data?.markdown || scrapeResult.data?.html || '';
    const cleanText = content.substring(0, 8000); // Limit to 8000 chars
    
    // Use OpenAI to extract structured product information
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a supplement product data extraction expert. Extract structured information about dietary supplements from product page content. Return ONLY valid JSON with these fields:
{
  "productName": "string",
  "brand": "string",
  "category": "string (vitamins|sports|herbal|probiotics|protein|specialty)",
  "supplementForm": "string (capsules|tablets|softgels|powder|gummies|liquid)",
  "keyIngredients": "string (comma-separated)",
  "servingSize": "string",
  "servingsPerContainer": "string",
  "primaryBenefits": "string (one benefit per line)",
  "targetAudience": "string",
  "certifications": "string (comma-separated, e.g., GMP, Third-party tested, Non-GMO)",
  "ingredientsList": "string"
}

If any field cannot be determined, use an empty string. Be specific and accurate.`
        },
        {
          role: "user",
          content: `Extract supplement product information from this product page content:\n\n${cleanText}`
        }
      ],
      temperature: 0.3,
      response_format: { type: "json_object" }
    });
    
    const extractedData = JSON.parse(completion.choices[0].message.content);
    
    console.log('✅ Extracted data from URL:', extractedData);
    
    return {
      success: true,
      data: extractedData,
      source: url
    };
    
  } catch (error) {
    console.error('URL scraping failed:', error);
    return {
      success: false,
      error: error.message,
      details: 'Failed to extract product information from URL. Please try entering details manually.'
    };
  }
};

/**
 * Validate if URL is likely a product page
 * @param {string} url - The URL to validate
 * @returns {boolean} Whether the URL appears valid
 */
export const isValidProductURL = (url) => {
  try {
    const urlObj = new URL(url);
    // Check for common e-commerce patterns
    const validPatterns = [
      /amazon\./i,
      /walmart\./i,
      /target\./i,
      /ebay\./i,
      /shopify/i,
      /\/product/i,
      /\/dp\//i,
      /\/p\//i
    ];
    
    return validPatterns.some(pattern => 
      pattern.test(urlObj.hostname) || pattern.test(urlObj.pathname)
    );
  } catch {
    return false;
  }
};