import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import styled from 'styled-components';

const UploaderContainer = styled.div`
  margin: 2rem 0;
  padding: 2rem;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h3`
  color: #1f2937;
  margin-bottom: 1rem;
  font-size: 1.25rem;
  font-weight: 600;
`;

const DropzoneArea = styled.div`
  border: 2px dashed ${props => props.isDragActive ? '#3b82f6' : '#d1d5db'};
  border-radius: 8px;
  padding: 3rem 2rem;
  text-align: center;
  cursor: pointer;
  background-color: ${props => props.isDragActive ? '#eff6ff' : '#f9fafb'};
  transition: all 0.2s ease;

  &:hover {
    border-color: #3b82f6;
    background-color: #eff6ff;
  }
`;

const DropzoneText = styled.p`
  color: #6b7280;
  font-size: 0.875rem;
  margin: 0.5rem 0;
`;

const DropzoneIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const ImagePreviewContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
`;

const ImagePreviewItem = styled.div`
  position: relative;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  background: #f3f4f6;
`;

const PreviewImage = styled.img`
  width: 100%;
  height: 200px;
  object-fit: cover;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  cursor: pointer;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(220, 38, 38, 1);
  }
`;

const ImageLabel = styled.div`
  padding: 0.5rem;
  font-size: 0.75rem;
  color: #374151;
  background: white;
  border-top: 1px solid #e5e7eb;
`;

const HelpText = styled.p`
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 1rem;
  font-style: italic;
`;

const ImageUploader = ({ images, onImagesChange, maxImages = 5 }) => {
  const onDrop = useCallback((acceptedFiles) => {
    const newImages = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));
    
    const updatedImages = [...images, ...newImages].slice(0, maxImages);
    onImagesChange(updatedImages);
  }, [images, maxImages, onImagesChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp']
    },
    maxFiles: maxImages - images.length,
    multiple: true
  });

  const removeImage = (index) => {
    const updatedImages = images.filter((_, i) => i !== index);
    onImagesChange(updatedImages);
  };

  return (
    <UploaderContainer>
      <Title>Product Images</Title>
      
      {images.length < maxImages && (
        <DropzoneArea {...getRootProps()} isDragActive={isDragActive}>
          <input {...getInputProps()} />
          <DropzoneIcon>📷</DropzoneIcon>
          {isDragActive ? (
            <DropzoneText><strong>Drop the supplement images here</strong></DropzoneText>
          ) : (
            <>
              <DropzoneText>
                <strong>Drag & drop supplement images here</strong>
              </DropzoneText>
              <DropzoneText>or click to browse files</DropzoneText>
              <DropzoneText style={{ marginTop: '1rem', color: '#9ca3af' }}>
                Supported formats: JPG, PNG, WEBP (up to {maxImages} images)
              </DropzoneText>
            </>
          )}
        </DropzoneArea>
      )}

      {images.length > 0 && (
        <>
          <ImagePreviewContainer>
            {images.map((image, index) => (
              <ImagePreviewItem key={index}>
                <PreviewImage src={image.preview} alt={`Supplement image ${index + 1}`} />
                <RemoveButton onClick={() => removeImage(index)}>
                  ×
                </RemoveButton>
                <ImageLabel>
                  {index === 0 ? '🏷️ Main Image' : `Image ${index + 1}`}
                </ImageLabel>
              </ImagePreviewItem>
            ))}
          </ImagePreviewContainer>
          
          <HelpText>
            💡 Tip: First image will be used as the main product image. Include supplement facts panel 
            for better compliance visibility.
          </HelpText>
        </>
      )}
    </UploaderContainer>
  );
};

export default ImageUploader;