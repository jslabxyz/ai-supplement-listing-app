import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { validateTitle, validateBulletPoints, validateDescription, COMPLIANCE_LEVELS } from '../../utils/compliance/validator.js';

const FormContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
`;

const FormTitle = styled.h2`
  color: #1f2937;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
  font-weight: 600;
`;

const FormGrid = styled.div`
  display: grid;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  color: #374151;
  font-size: 0.875rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 2px solid ${props => 
    props.complianceLevel === COMPLIANCE_LEVELS.FAIL ? '#ef4444' :
    props.complianceLevel === COMPLIANCE_LEVELS.WARNING ? '#f59e0b' : '#d1d5db'
  };
  border-radius: 6px;
  font-size: 0.875rem;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    ring: 2px solid rgba(59, 130, 246, 0.1);
  }
`;

const TextArea = styled.textarea`
  padding: 0.75rem;
  border: 2px solid ${props => 
    props.complianceLevel === COMPLIANCE_LEVELS.FAIL ? '#ef4444' :
    props.complianceLevel === COMPLIANCE_LEVELS.WARNING ? '#f59e0b' : '#d1d5db'
  };
  border-radius: 6px;
  font-size: 0.875rem;
  resize: vertical;
  min-height: 100px;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    ring: 2px solid rgba(59, 130, 246, 0.1);
  }
`;

const Select = styled.select`
  padding: 0.75rem;
  border: 2px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background-color: #ffffff;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    ring: 2px solid rgba(59, 130, 246, 0.1);
  }
`;

const ComplianceIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-radius: 4px;
  background-color: ${props =>
    props.level === COMPLIANCE_LEVELS.PASS ? '#dcfce7' :
    props.level === COMPLIANCE_LEVELS.WARNING ? '#fef3c7' : '#fee2e2'
  };
  color: ${props =>
    props.level === COMPLIANCE_LEVELS.PASS ? '#166534' :
    props.level === COMPLIANCE_LEVELS.WARNING ? '#92400e' : '#dc2626'
  };
  font-size: 0.75rem;
`;

const CharacterCount = styled.span`
  font-size: 0.75rem;
  color: ${props => props.overLimit ? '#dc2626' : '#6b7280'};
  text-align: right;
`;

const ViolationsList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0.5rem 0;
  
  li {
    padding: 0.25rem 0;
    font-size: 0.75rem;
    color: #dc2626;
    
    &:before {
      content: '⚠️ ';
      margin-right: 0.25rem;
    }
  }
`;

const GenerateButton = styled.button`
  padding: 1rem 2rem;
  background-color: #3b82f6;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 2rem;

  &:hover {
    background-color: #2563eb;
    transform: translateY(-1px);
  }

  &:disabled {
    background-color: #9ca3af;
    cursor: not-allowed;
    transform: none;
  }
`;

const SupplementForm = ({ onFormSubmit, marketplace = 'US', initialData = null }) => {
  const [formData, setFormData] = useState({
    productName: '',
    brand: '',
    ingredientsList: '',
    servingSize: '',
    servingsPerContainer: '',
    supplementForm: 'capsules',
    primaryBenefits: '',
    targetAudience: '',
    keyIngredients: '',
    certifications: '',
    category: 'vitamins'
  });

  // Update form data when initialData changes (from URL scraping)
  useEffect(() => {
    if (initialData) {
      console.log('📝 Form receiving initial data:', initialData);
      setFormData(prev => {
        const newData = {
          ...prev,
          ...initialData
        };
        console.log('📝 Form data updated to:', newData);
        return newData;
      });
    }
  }, [initialData]);

  const [validations, setValidations] = useState({});

  // Real-time validation
  useEffect(() => {
    const newValidations = {};
    
    // Validate product name (used for title generation)
    if (formData.productName) {
      newValidations.productName = validateTitle(formData.productName, marketplace);
    }
    
    // Validate primary benefits (used for bullet points)
    if (formData.primaryBenefits) {
      const benefits = formData.primaryBenefits.split('\n').filter(b => b.trim());
      if (benefits.length > 0) {
        newValidations.primaryBenefits = validateBulletPoints(benefits, marketplace);
      }
    }
    
    setValidations(newValidations);
  }, [formData, marketplace]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFormSubmit(formData);
  };

  const isFormValid = () => {
    return formData.productName &&
           formData.brand &&
           formData.ingredientsList &&
           formData.primaryBenefits &&
           (!validations.productName || validations.productName.level !== COMPLIANCE_LEVELS.FAIL);
  };

  const supplementCategories = [
    { value: 'vitamins', label: 'Vitamins & Minerals' },
    { value: 'herbal', label: 'Herbal Supplements' },
    { value: 'sports', label: 'Sports Nutrition' },
    { value: 'specialty', label: 'Specialty Supplements' },
    { value: 'probiotics', label: 'Probiotics' },
    { value: 'protein', label: 'Protein Supplements' }
  ];

  const supplementForms = [
    'capsules', 'tablets', 'softgels', 'powder', 'liquid', 'gummies', 'drops'
  ];

  return (
    <FormContainer>
      <FormTitle>Supplement Information</FormTitle>
      <form onSubmit={handleSubmit}>
        <FormGrid>
          {/* Product Name */}
          <FormGroup>
            <Label htmlFor="productName">Product Name *</Label>
            <Input
              id="productName"
              type="text"
              value={formData.productName}
              onChange={(e) => handleInputChange('productName', e.target.value)}
              placeholder="e.g., Premium Omega-3 Fish Oil"
              complianceLevel={validations.productName?.level}
              maxLength={200}
            />
            <CharacterCount overLimit={formData.productName.length > 200}>
              {formData.productName.length}/200 characters
            </CharacterCount>
            
            {validations.productName && (
              <ComplianceIndicator level={validations.productName.level}>
                {validations.productName.level === COMPLIANCE_LEVELS.PASS ? '✓ Compliant' :
                 validations.productName.level === COMPLIANCE_LEVELS.WARNING ? '⚠️ Warnings' : '❌ Violations'}
                (Score: {validations.productName.score}/100)
              </ComplianceIndicator>
            )}
            
            {validations.productName?.violations?.length > 0 && (
              <ViolationsList>
                {validations.productName.violations.map((violation, index) => (
                  <li key={index}>{violation.message}</li>
                ))}
              </ViolationsList>
            )}
          </FormGroup>

          {/* Brand */}
          <FormGroup>
            <Label htmlFor="brand">Brand Name *</Label>
            <Input
              id="brand"
              type="text"
              value={formData.brand}
              onChange={(e) => handleInputChange('brand', e.target.value)}
              placeholder="Your supplement brand name"
            />
          </FormGroup>

          {/* Category */}
          <FormGroup>
            <Label htmlFor="category">Supplement Category</Label>
            <Select
              id="category"
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value)}
            >
              {supplementCategories.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </Select>
          </FormGroup>

          {/* Supplement Form */}
          <FormGroup>
            <Label htmlFor="supplementForm">Supplement Form</Label>
            <Select
              id="supplementForm"
              value={formData.supplementForm}
              onChange={(e) => handleInputChange('supplementForm', e.target.value)}
            >
              {supplementForms.map(form => (
                <option key={form} value={form}>{form.charAt(0).toUpperCase() + form.slice(1)}</option>
              ))}
            </Select>
          </FormGroup>

          {/* Key Ingredients */}
          <FormGroup>
            <Label htmlFor="ingredientsList">Key Ingredients List *</Label>
            <TextArea
              id="ingredientsList"
              value={formData.ingredientsList}
              onChange={(e) => handleInputChange('ingredientsList', e.target.value)}
              placeholder="e.g., Omega-3 Fatty Acids (EPA 300mg, DHA 200mg), Vitamin E, etc."
            />
          </FormGroup>

          {/* Serving Information */}
          <FormGroup>
            <Label htmlFor="servingSize">Serving Size</Label>
            <Input
              id="servingSize"
              type="text"
              value={formData.servingSize}
              onChange={(e) => handleInputChange('servingSize', e.target.value)}
              placeholder="e.g., 2 capsules"
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="servingsPerContainer">Servings Per Container</Label>
            <Input
              id="servingsPerContainer"
              type="number"
              value={formData.servingsPerContainer}
              onChange={(e) => handleInputChange('servingsPerContainer', e.target.value)}
              placeholder="e.g., 30"
            />
          </FormGroup>

          {/* Primary Benefits */}
          <FormGroup>
            <Label htmlFor="primaryBenefits">Primary Benefits (one per line) *</Label>
            <TextArea
              id="primaryBenefits"
              value={formData.primaryBenefits}
              onChange={(e) => handleInputChange('primaryBenefits', e.target.value)}
              placeholder="Supports heart health&#10;May help maintain cholesterol levels&#10;Rich in Omega-3 fatty acids"
              rows={5}
              complianceLevel={validations.primaryBenefits?.level}
            />
            
            {validations.primaryBenefits && (
              <ComplianceIndicator level={validations.primaryBenefits.level}>
                {validations.primaryBenefits.level === COMPLIANCE_LEVELS.PASS ? '✓ Compliant' :
                 validations.primaryBenefits.level === COMPLIANCE_LEVELS.WARNING ? '⚠️ Warnings' : '❌ Violations'}
                (Score: {validations.primaryBenefits.score}/100)
              </ComplianceIndicator>
            )}
            
            {validations.primaryBenefits?.violations?.length > 0 && (
              <ViolationsList>
                {validations.primaryBenefits.violations.map((violation, index) => (
                  <li key={index}>
                    Bullet {violation.bulletIndex}: {violation.message}
                  </li>
                ))}
              </ViolationsList>
            )}
          </FormGroup>

          {/* Target Audience */}
          <FormGroup>
            <Label htmlFor="targetAudience">Target Audience</Label>
            <Input
              id="targetAudience"
              type="text"
              value={formData.targetAudience}
              onChange={(e) => handleInputChange('targetAudience', e.target.value)}
              placeholder="e.g., Adults, Athletes, Seniors"
            />
          </FormGroup>

          {/* Certifications */}
          <FormGroup>
            <Label htmlFor="certifications">Certifications & Quality Standards</Label>
            <TextArea
              id="certifications"
              value={formData.certifications}
              onChange={(e) => handleInputChange('certifications', e.target.value)}
              placeholder="e.g., GMP Certified, Third-party tested, Non-GMO, NSF Certified"
              rows={2}
            />
          </FormGroup>
        </FormGrid>

        <GenerateButton
          type="submit"
          disabled={!isFormValid()}
        >
          Generate Compliant Supplement Listing
        </GenerateButton>
      </form>
    </FormContainer>
  );
};

export default SupplementForm;