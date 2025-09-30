import { useState } from 'react';
import styled from 'styled-components';
import { scrapeProductFromURL, isValidProductURL } from '../../utils/scraping/urlScraper';

const URLInputContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h2`
  color: #1f2937;
  margin-bottom: 1rem;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Description = styled.p`
  color: #6b7280;
  margin-bottom: 1.5rem;
  font-size: 0.875rem;
`;

const InputGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const URLField = styled.input`
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }

  &::placeholder {
    color: #9ca3af;
  }

  &:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
  }
`;

const ScrapeButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: ${props => props.disabled ? '#9ca3af' : '#3b82f6'};
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.2s ease;
  white-space: nowrap;

  &:hover {
    background: ${props => props.disabled ? '#9ca3af' : '#2563eb'};
    transform: ${props => props.disabled ? 'none' : 'translateY(-1px)'};
  }
`;

const StatusMessage = styled.div`
  padding: 0.75rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  background: ${props => 
    props.type === 'success' ? '#dcfce7' :
    props.type === 'error' ? '#fee2e2' :
    props.type === 'loading' ? '#dbeafe' : '#f3f4f6'
  };
  color: ${props =>
    props.type === 'success' ? '#166534' :
    props.type === 'error' ? '#dc2626' :
    props.type === 'loading' ? '#1e40af' : '#374151'
  };
  border-left: 4px solid ${props =>
    props.type === 'success' ? '#10b981' :
    props.type === 'error' ? '#ef4444' :
    props.type === 'loading' ? '#3b82f6' : '#6b7280'
  };
`;

const ExampleURLs = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 6px;
`;

const ExampleTitle = styled.div`
  font-size: 0.75rem;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
`;

const ExampleLink = styled.button`
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 0.75rem;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
  margin-right: 1rem;
  margin-bottom: 0.25rem;

  &:hover {
    color: #2563eb;
  }
`;

function URLInput({ onDataExtracted, disabled }) {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleScrape = async () => {
    if (!url.trim()) {
      setStatus({ type: 'error', message: 'Please enter a URL' });
      return;
    }

    if (!isValidProductURL(url)) {
      setStatus({ type: 'error', message: 'Please enter a valid product URL (Amazon, Walmart, etc.)' });
      return;
    }

    setIsLoading(true);
    setStatus({ type: 'loading', message: 'Extracting product information from URL...' });

    try {
      const result = await scrapeProductFromURL(url);

      if (result.success) {
        console.log('✅ URL scraping successful, passing data to parent:', result.data);
        setStatus({ type: 'success', message: '✓ Product information extracted successfully!' });
        onDataExtracted(result.data);
        
        // Clear success message after 3 seconds
        setTimeout(() => setStatus(null), 3000);
      } else {
        setStatus({ type: 'error', message: result.details || result.error });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'Failed to extract product information. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isLoading && !disabled) {
      handleScrape();
    }
  };

  const setExampleURL = (exampleUrl) => {
    setUrl(exampleUrl);
    setStatus(null);
  };

  return (
    <URLInputContainer>
      <Title>🔗 Import from URL</Title>
      <Description>
        Paste a product URL to automatically extract supplement details (Amazon, Walmart, etc.)
      </Description>

      <InputGroup>
        <URLField
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="https://www.amazon.com/product/..."
          disabled={isLoading || disabled}
        />
        <ScrapeButton
          onClick={handleScrape}
          disabled={isLoading || disabled || !url.trim()}
        >
          {isLoading ? '⏳ Extracting...' : '🔍 Extract Details'}
        </ScrapeButton>
      </InputGroup>

      {status && (
        <StatusMessage type={status.type}>
          {status.message}
        </StatusMessage>
      )}

      <ExampleURLs>
        <ExampleTitle>Example URLs (for testing):</ExampleTitle>
        <ExampleLink onClick={() => setExampleURL('https://www.amazon.com/dp/B00K0N7Y7S')}>
          Amazon Vitamin D3
        </ExampleLink>
        <ExampleLink onClick={() => setExampleURL('https://www.amazon.com/dp/B07B4CFX43')}>
          Amazon Multivitamin
        </ExampleLink>
      </ExampleURLs>
    </URLInputContainer>
  );
}

export default URLInput;