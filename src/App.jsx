import { useState } from 'react';
import styled from 'styled-components';
import MarketplaceSelector from './components/ui/MarketplaceSelector';
import URLInput from './components/forms/URLInput';
import SupplementForm from './components/forms/SupplementForm';
import ImageUploader from './components/ui/ImageUploader';
import { generateSupplementContent } from './utils/ai/contentGenerator';
import { validateListing } from './utils/compliance/validator';
import { exportToCSV, exportToPDF } from './utils/export/exporter';
import { MARKETPLACES } from './utils/language/marketplaceLanguage';

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
`;

const Header = styled.header`
  text-align: center;
  color: white;
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
`;

const Subtitle = styled.p`
  font-size: 1.125rem;
  opacity: 0.9;
`;

const ContentArea = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const ResultsContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-top: 2rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
`;

const ResultsTitle = styled.h2`
  color: #1f2937;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
`;

const ContentSection = styled.div`
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 8px;
  border-left: 4px solid #3b82f6;
`;

const SectionTitle = styled.h3`
  color: #374151;
  font-size: 1.125rem;
  margin-bottom: 1rem;
  font-weight: 600;
`;

const ContentText = styled.p`
  color: #4b5563;
  line-height: 1.6;
  margin: 0.5rem 0;
`;

const BulletList = styled.ul`
  list-style: none;
  padding: 0;
`;

const BulletItem = styled.li`
  color: #4b5563;
  padding: 0.5rem 0;
  padding-left: 1.5rem;
  position: relative;
  
  &:before {
    content: '✓';
    position: absolute;
    left: 0;
    color: #10b981;
    font-weight: bold;
  }
`;

const ComplianceCard = styled.div`
  background: ${props => 
    props.level === 'pass' ? '#dcfce7' :
    props.level === 'warning' ? '#fef3c7' : '#fee2e2'
  };
  border: 2px solid ${props => 
    props.level === 'pass' ? '#10b981' :
    props.level === 'warning' ? '#f59e0b' : '#ef4444'
  };
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
`;

const ComplianceScore = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: ${props => 
    props.level === 'pass' ? '#166534' :
    props.level === 'warning' ? '#92400e' : '#dc2626'
  };
  margin-bottom: 0.5rem;
`;

const ExportButtons = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  flex-wrap: wrap;
`;

const ExportButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: ${props => props.primary ? '#3b82f6' : '#6b7280'};
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.primary ? '#2563eb' : '#4b5563'};
    transform: translateY(-1px);
  }

  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
  }
`;

const LoadingOverlay = styled.div`
  background: white;
  border-radius: 12px;
  padding: 3rem;
  text-align: center;
  margin-top: 2rem;
`;

const LoadingSpinner = styled.div`
  font-size: 3rem;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

function App() {
  const [marketplace, setMarketplace] = useState(MARKETPLACES.US);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [images, setImages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState(null);
  const [scrapedData, setScrapedData] = useState(null);

  const handleURLDataExtracted = (data) => {
    console.log('📥 Received scraped data in App:', data);
    setScrapedData(data);
    // Reset generated content when new data is scraped
    setGeneratedContent(null);
  };

  const handleFormSubmit = async (data) => {
    setIsGenerating(true);
    setFormData(data);
    
    try {
      // Generate compliant content
      const result = await generateSupplementContent(data, marketplace);
      
      if (result.success) {
        setGeneratedContent(result);
      } else {
        alert('Failed to generate content: ' + result.error);
      }
    } catch (error) {
      alert('An error occurred: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCSV = () => {
    if (generatedContent) {
      const listingData = {
        ...generatedContent.content,
        formData
      };
      const result = exportToCSV(listingData, marketplace);
      if (result.success) {
        alert(`✓ CSV exported successfully: ${result.filename}`);
      } else {
        alert('Export failed: ' + result.error);
      }
    }
  };

  const handleExportPDF = () => {
    if (generatedContent) {
      const listingData = {
        ...generatedContent.content,
        formData
      };
      const result = exportToPDF(listingData, marketplace, generatedContent.validation);
      if (result.success) {
        alert(`✓ PDF exported successfully: ${result.filename}`);
      } else {
        alert('Export failed: ' + result.error);
      }
    }
  };

  return (
    <AppContainer>
      <Header>
        <Title>🏥 AI Supplement Listing Generator</Title>
        <Subtitle>
          Generate compliant Amazon supplement listings with FDA/MHRA compliance automation
        </Subtitle>
      </Header>

      <ContentArea>
        <MarketplaceSelector 
          selectedMarketplace={marketplace}
          onMarketplaceChange={setMarketplace}
        />

        <URLInput 
          onDataExtracted={handleURLDataExtracted}
          disabled={isGenerating}
        />

        <SupplementForm 
          onFormSubmit={handleFormSubmit}
          marketplace={marketplace}
          initialData={scrapedData}
        />

        {isGenerating && (
          <LoadingOverlay>
            <LoadingSpinner>⚙️</LoadingSpinner>
            <h3>Generating compliant supplement listing...</h3>
            <p>Applying {marketplace === MARKETPLACES.US ? 'FDA' : 'MHRA'} guidelines</p>
          </LoadingOverlay>
        )}

        {generatedContent && !isGenerating && (
          <ResultsContainer>
            <ResultsTitle>Generated Supplement Listing</ResultsTitle>

            <ComplianceCard level={generatedContent.validation.overall.level}>
              <ComplianceScore level={generatedContent.validation.overall.level}>
                {generatedContent.validation.overall.score}/100
              </ComplianceScore>
              <p style={{ margin: 0, fontWeight: 600 }}>
                Compliance Status: {generatedContent.validation.overall.level.toUpperCase()}
              </p>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem' }}>
                {generatedContent.validation.overall.violationCount} violations • 
                {generatedContent.validation.overall.warningCount} warnings
              </p>
            </ComplianceCard>

            <ContentSection>
              <SectionTitle>Product Title</SectionTitle>
              <ContentText>{generatedContent.content.title}</ContentText>
              <ContentText style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                {generatedContent.content.title.length}/200 characters
              </ContentText>
            </ContentSection>

            <ContentSection>
              <SectionTitle>Key Product Features</SectionTitle>
              <BulletList>
                {generatedContent.content.bulletPoints.map((bullet, index) => (
                  <BulletItem key={index}>{bullet}</BulletItem>
                ))}
              </BulletList>
            </ContentSection>

            <ContentSection>
              <SectionTitle>Product Description</SectionTitle>
              <ContentText>{generatedContent.content.description}</ContentText>
              <ContentText style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                {generatedContent.content.description.length}/2000 characters
              </ContentText>
            </ContentSection>

            <ImageUploader 
              images={images}
              onImagesChange={setImages}
            />

            <ExportButtons>
              <ExportButton 
                primary 
                onClick={handleExportCSV}
                disabled={!generatedContent.validation.readyForExport}
              >
                📄 Export to Amazon CSV
              </ExportButton>
              <ExportButton onClick={handleExportPDF}>
                📋 Export to PDF
              </ExportButton>
              {images.length > 0 && (
                <ExportButton>
                  🖼️ Export Images ({images.length})
                </ExportButton>
              )}
            </ExportButtons>

            {!generatedContent.validation.readyForExport && (
              <ContentText style={{ color: '#dc2626', marginTop: '1rem', fontWeight: 600 }}>
                ⚠️ Listing contains compliance violations. Please review and regenerate before exporting.
              </ContentText>
            )}
          </ResultsContainer>
        )}
      </ContentArea>
    </AppContainer>
  );
}

export default App;
