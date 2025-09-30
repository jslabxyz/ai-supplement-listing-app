import React from 'react';
import styled from 'styled-components';
import { MARKETPLACES } from '../../utils/language/marketplaceLanguage.js';

const SelectorContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 2rem;
  padding: 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  background-color: #f8fafc;
`;

const Label = styled.label`
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const MarketplaceButton = styled.button`
  padding: 0.75rem 1.5rem;
  border: 2px solid ${props => props.active ? '#3b82f6' : '#d1d5db'};
  background-color: ${props => props.active ? '#3b82f6' : '#ffffff'};
  color: ${props => props.active ? '#ffffff' : '#374151'};
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;

  &:hover {
    border-color: #3b82f6;
    background-color: ${props => props.active ? '#2563eb' : '#f3f4f6'};
  }

  &:focus {
    outline: none;
    ring: 2px solid #3b82f6;
    ring-offset: 2px;
  }
`;

const MarketplaceFlag = styled.span`
  font-size: 1.5rem;
`;

const MarketplaceInfo = styled.div`
  font-size: 0.75rem;
  text-align: center;
`;

const LanguageNote = styled.p`
  margin-top: 0.75rem;
  font-size: 0.75rem;
  color: #6b7280;
  font-style: italic;
`;

const MarketplaceSelector = ({ selectedMarketplace, onMarketplaceChange }) => {
  const marketplaceInfo = {
    [MARKETPLACES.US]: {
      flag: '🇺🇸',
      name: 'Amazon US',
      language: 'US English',
      regulatory: 'FDA Guidelines',
      domain: '.com'
    },
    [MARKETPLACES.UK]: {
      flag: '🇬🇧',
      name: 'Amazon UK',
      language: 'British English',
      regulatory: 'MHRA Guidelines',
      domain: '.co.uk'
    }
  };

  return (
    <SelectorContainer>
      <Label>Select Amazon Marketplace</Label>
      <ButtonGroup>
        {Object.values(MARKETPLACES).map(marketplace => {
          const info = marketplaceInfo[marketplace];
          return (
            <MarketplaceButton
              key={marketplace}
              active={selectedMarketplace === marketplace}
              onClick={() => onMarketplaceChange(marketplace)}
              type="button"
            >
              <MarketplaceFlag>{info.flag}</MarketplaceFlag>
              <MarketplaceInfo>
                <div>{info.name}</div>
                <div>{info.domain}</div>
              </MarketplaceInfo>
            </MarketplaceButton>
          );
        })}
      </ButtonGroup>
      
      {selectedMarketplace && (
        <LanguageNote>
          ✓ All content will be generated using{' '}
          <strong>{marketplaceInfo[selectedMarketplace].language}</strong> spelling and{' '}
          <strong>{marketplaceInfo[selectedMarketplace].regulatory}</strong> compliance standards
        </LanguageNote>
      )}
    </SelectorContainer>
  );
};

export default MarketplaceSelector;