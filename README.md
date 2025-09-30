# 🏥 AI-Generated Amazon Supplement Listing App MVP

An AI-powered web application designed specifically for Amazon sellers in the supplements and health products category. Generate optimized, compliant supplement listings that adhere to strict health product regulations and Amazon's enhanced requirements.

## 🎯 Overview

This MVP is a **front-end-only** application that leverages advanced Amazon compliance automation and category expertise to generate optimized supplement listings. It's purpose-built exclusively for dietary supplements, vitamins, minerals, herbal products, sports nutrition, and related health products sold on Amazon.

### Key Features

- ✅ **Supplement-Specific Product Input** - Specialized forms for supplement details, ingredients, dosage, and health benefits
- 🤖 **AI Content Generation** - Generates Amazon-optimized titles, bullet points, and descriptions
- 🛡️ **Compliance Validation** - Real-time FDA/MHRA compliance checking with prohibited terms filtering
- 🌍 **Multi-Marketplace Support** - Amazon US (.com) and Amazon UK (.co.uk) with language switching
- 📷 **Image Upload** - Drag-and-drop functionality for supplement product images
- 📦 **Export Functionality** - CSV (Amazon Bulk Upload format), PDF, and image exports

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn package manager

### Installation

1. **Clone or navigate to the repository:**
```bash
cd /Users/jason/Projects/ai-supplement-listing-app
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm run dev
```

4. **Open your browser:**
Navigate to `http://localhost:5173` to view the application.

### Building for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` directory, ready for deployment to static hosting platforms.

## 📖 User Guide

### Step 1: Select Your Marketplace

Choose between Amazon US or Amazon UK. This automatically switches:
- Language standards (US English vs British English)
- Regulatory compliance framework (FDA vs MHRA)
- Terminology and spelling conventions

### Step 2: Enter Supplement Information

Fill out the specialized form with:
- **Product Name** - Your supplement's name (with real-time compliance validation)
- **Brand** - Your supplement brand name
- **Category** - Select from supplement categories (Vitamins, Sports Nutrition, etc.)
- **Supplement Form** - Choose capsules, tablets, powder, etc.
- **Key Ingredients** - List your supplement's active ingredients
- **Serving Information** - Serving size and servings per container
- **Primary Benefits** - Health benefits (automatically validated for compliance)
- **Target Audience** - Who the supplement is designed for
- **Certifications** - GMP, Third-party tested, Non-GMO, etc.

### Step 3: Generate Compliant Listing

Click "Generate Compliant Supplement Listing" to create:
- Optimized product title (200 chars max, Amazon format)
- 5 compelling bullet points (FDA/MHRA compliant)
- Detailed product description (supplement facts formatted)

### Step 4: Review Compliance Score

The app displays:
- **Overall Compliance Score** (0-100)
- **Violations Count** - Prohibited terms or regulatory issues
- **Warnings Count** - Suggestions for improved compliance
- **Ready for Export Status** - Green light when compliant

### Step 5: Upload Product Images

Drag and drop supplement product images:
- Main product image
- Supplement facts panel
- Ingredient list
- Lifestyle/usage shots

### Step 6: Export Your Listing

Choose your export format:
- **CSV** - Amazon Bulk Upload format (marketplace-specific)
- **PDF** - Professional listing review with compliance summary
- **Images** - Download product images

## 🏗️ Technical Architecture

### Technology Stack

- **Frontend Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Styled Components
- **File Processing:** jsPDF, html2canvas, file-saver
- **Image Handling:** react-dropzone
- **Deployment:** Static hosting ready (Vercel, Netlify, GitHub Pages)

### Project Structure

```
src/
├── components/
│   ├── forms/
│   │   └── SupplementForm.jsx       # Specialized supplement input form
│   ├── ui/
│   │   ├── MarketplaceSelector.jsx  # US/UK marketplace selector
│   │   └── ImageUploader.jsx        # Image upload with preview
│   └── export/
├── utils/
│   ├── compliance/
│   │   └── validator.js             # FDA/MHRA compliance validation
│   ├── language/
│   │   └── marketplaceLanguage.js   # US/UK language switching
│   ├── ai/
│   │   └── contentGenerator.js      # AI content generation engine
│   └── export/
│       └── exporter.js              # CSV/PDF export functionality
├── data/
│   └── prohibitedTerms.js           # Prohibited terms database
├── App.jsx                          # Main application component
└── main.jsx                         # Application entry point
```

## 🔒 Compliance Features

### FDA/MHRA Compliance Validation

The app automatically checks for:
- ❌ **Disease Claims** - "cure," "treat," "diagnose," "prevent disease"
- ❌ **Misleading Claims** - "FDA approved," "guaranteed," "miracle"
- ❌ **Exaggerated Claims** - "instant," "100% effective"
- ❌ **Disease References** - Specific disease mentions

### Compliant Language Patterns

Automatically converts to compliant structure/function language:
- ✅ "Supports" instead of "cures"
- ✅ "May help maintain" instead of "prevents"
- ✅ "Formulated to support" instead of "guaranteed"

### Real-Time Validation

- Character count monitoring (title, bullets, description)
- Field-level compliance scoring
- Violation flagging with suggestions
- Overall listing compliance score

## 🌍 Marketplace-Specific Features

### Amazon US (.com)
- US English spelling (fiber, color, flavor)
- FDA compliance framework
- Daily Value (DV) terminology
- "Manufactured in USA" language

### Amazon UK (.co.uk)
- British English spelling (fibre, colour, flavour)
- MHRA compliance framework
- Nutrient Reference Value (NRV) terminology
- "Manufactured in UK" language

## 🎨 Design Philosophy

- **Compliance-First UI** - Validation status indicators at every step
- **Clean & Minimal** - Focused on supplement seller workflow efficiency
- **Responsive Design** - Optimized for desktop inventory management
- **Professional Aesthetic** - Suitable for health product business environments

## 🚧 Future Enhancements

### Backend Integration (Post-MVP)
- User authentication and saved listings
- Database integration (FDA GRAS, NIH supplement facts)
- Compliance API services for real-time regulatory updates
- Multi-marketplace sync across Amazon US/UK

### Advanced Features
- AI model integration (OpenAI GPT-4, Claude)
- Batch listing generation
- A/B testing for listing optimization
- Performance analytics and SEO scoring
- Additional marketplaces (EU, Canada, Australia)

## 📝 Development Notes

### Mock AI Service

The MVP uses a mock AI service with intelligent content generation rules. In production, replace with actual AI API integration:

```javascript
// src/utils/ai/contentGenerator.js
// Replace mockAIService with real API calls to OpenAI, Claude, etc.
```

### Compliance Database

The prohibited terms database can be extended with:
- FDA GRAS substance database
- Banned ingredient lists
- Health claim validators
- Ingredient interaction checks

### Export Format

CSV export uses simplified Amazon Bulk Upload format. Extend with:
- Full Amazon catalog template support
- Multiple product variations
- International attribute requirements
- Brand Registry integration

## 🤝 Contributing

This is an MVP project. Contributions welcome for:
- Enhanced compliance rules
- Additional marketplace support
- UI/UX improvements
- Export format extensions

## 📄 License

MIT License - Free to use and modify for commercial projects

## 🆘 Support

For issues, questions, or feature requests, please open an issue in the repository.

---

**Built with ❤️ for Amazon supplement sellers**

*Compliance Note: This tool assists with listing creation but does not guarantee Amazon approval or regulatory compliance. Always review generated content and consult with regulatory professionals for supplement marketing.*