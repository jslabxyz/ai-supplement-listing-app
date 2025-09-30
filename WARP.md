# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

AI-powered web application for generating FDA/MHRA compliant Amazon supplement listings. This is a **front-end-only MVP** built with React 18 + Vite, focused exclusively on dietary supplements, vitamins, and health products sold on Amazon US and UK marketplaces.

## Common Development Commands

### Development Server
```bash
npm run dev
```
Starts Vite dev server at http://localhost:5173

### Production Build
```bash
npm run build
```
Outputs production files to `dist/` directory for static hosting deployment

### Linting
```bash
npm run lint
```
Runs ESLint with React hooks and refresh plugins

### Preview Production Build
```bash
npm run preview
```
Preview the production build locally before deployment

## Architecture Overview

### Compliance-First Architecture

The application is built around a **three-stage compliance validation pipeline**:

1. **Input Stage**: `SupplementForm` collects product data with real-time field validation
2. **Generation Stage**: `contentGenerator.js` produces compliant content using mock AI service
3. **Validation Stage**: `validator.js` scores content against FDA/MHRA prohibited terms database

Content flows: Form Input → AI Generation → Compliance Validation → Export

### Marketplace Language System

The app implements **dynamic language switching** between US/UK marketplaces:

- **Spelling Conversion**: `marketplaceLanguage.js` handles US↔UK spelling (fiber/fibre, color/colour)
- **Regulatory Terminology**: Switches between FDA/MHRA frameworks, Daily Value/NRV terminology
- **Content Localization**: All generated content passes through `convertTextForMarketplace()`

This affects all content generation and validation - marketplace selection propagates through the entire component tree.

### Core Component Structure

**App.jsx** is the main orchestrator managing:
- Marketplace state (US/UK)
- Form data and generated content state
- Image uploads
- Export operations

**Key data flow**: User submits form → `generateSupplementContent()` creates compliant listing → `validateListing()` checks compliance → Results displayed with score → Export to CSV/PDF

### Compliance Validation System

**Prohibited Terms Database** (`data/prohibitedTerms.js`):
- Disease claims (cure, treat, diagnose, prevent disease)
- FDA approval claims (FDA approved, FDA endorsed)
- Exaggerated claims (miracle, guaranteed, instant)
- Specific disease references (cancer, diabetes, COVID)

**Validation Scoring**:
- Base score: 100 points
- Violations: -20 points each (blocking)
- Warnings: -5 points each (non-blocking)
- Export disabled if violations > 0

**Validation runs on**:
- Title (200 char max)
- 5 Bullet points (250 char each)
- Description (2000 char max)

### Mock AI Service

The `contentGenerator.js` currently uses **rule-based content generation** simulating an AI service with 1.5s artificial delay. This is designed to be replaced with actual AI API integration.

**To integrate real AI**:
Replace `mockAIService()` function in `src/utils/ai/contentGenerator.js` with actual API calls to OpenAI, Claude, or similar services. The function signature and return structure should remain the same for compatibility with the validation pipeline.

### Export System

**CSV Export** (`exporter.js`):
- Generates Amazon Bulk Upload format
- Auto-generates SKU from brand + timestamp
- Includes all required Amazon supplement fields
- Marketplace-specific (US uses UPC, UK optimized)

**PDF Export**:
- Professional listing review format
- Includes compliance summary and score
- Uses jsPDF with text wrapping and pagination
- Suitable for client presentations or internal review

## Key Technical Patterns

### Styled Components Pattern
All styling uses styled-components with dynamic props for theme variations (compliance levels, marketplace colors).

### State Management
Simple useState-based state management in App.jsx. No Redux/Context needed for MVP scope.

### Compliance Language Transforms
The system automatically converts user input to compliant language:
- "cure" → "support"
- "prevent" → "may help maintain"
- "guaranteed" → "formulated to support"

These transforms happen during content generation and are validated post-generation.

### Amazon Character Limits
Strictly enforced character limits throughout:
- Title: 200 characters
- Bullet points: 250 characters each (5 total)
- Description: 2000 characters
- Generic keywords: 250 characters

## Important Development Notes

### Node Version
Requires Node.js v18 or higher for React 19 compatibility

### Mock AI Service Location
`src/utils/ai/contentGenerator.js` - Replace mockAIService function for production

### Compliance Database Extension
To add new prohibited terms or regulations:
- Edit `src/data/prohibitedTerms.js`
- Add terms to appropriate category
- Add compliant alternatives to `compliantAlternatives` object

### Testing Generated Content
Use the marketplace selector to switch between US/UK and verify:
- Spelling conversions work correctly
- Regulatory terminology switches properly
- Export CSV format changes based on marketplace

## Deployment Considerations

This is a static site ready for deployment to:
- Vercel (recommended - zero config)
- Netlify
- GitHub Pages
- Any static hosting service

No backend required for MVP. All compliance logic runs client-side.

## Future Integration Points

### Backend Integration (Post-MVP)
The codebase is structured to add:
- User authentication (wrap App with auth provider)
- API integration for AI services (replace mockAIService)
- Database for saved listings (add API calls to export functions)
- Real-time regulatory updates (extend prohibitedTerms with API source)

### Additional Marketplaces
To add EU/Canada/Australia marketplaces:
1. Extend `MARKETPLACES` enum in `marketplaceLanguage.js`
2. Add spelling/terminology mappings
3. Add regulatory framework to `validator.js`
4. Update CSV export format for marketplace-specific templates