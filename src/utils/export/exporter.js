import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';

// Export to CSV (Amazon Bulk Upload Format)
export const exportToCSV = (listingData, marketplace) => {
  try {
    const { title, bulletPoints, description, formData } = listingData;
    
    // Amazon CSV headers (simplified for MVP)
    const headers = [
      'SKU',
      'Product Name',
      'Product ID Type',
      'Product ID',
      'Brand Name',
      'Item Type',
      'Product Description',
      'Bullet Point 1',
      'Bullet Point 2',
      'Bullet Point 3',
      'Bullet Point 4',
      'Bullet Point 5',
      'Generic Keywords',
      'Serving Size',
      'Servings Per Container',
      'Marketplace'
    ];
    
    // Generate SKU from brand and product name
    const sku = `${formData.brand}-${Date.now()}`.replace(/\s+/g, '-').toUpperCase();
    
    // Prepare row data
    const row = [
      sku,
      title,
      'UPC', // or EAN for UK
      '', // Leave blank for manual entry
      formData.brand,
      formData.category || 'health-personal-care',
      description,
      bulletPoints[0] || '',
      bulletPoints[1] || '',
      bulletPoints[2] || '',
      bulletPoints[3] || '',
      bulletPoints[4] || '',
      formData.ingredientsList?.substring(0, 250) || '',
      formData.servingSize || '',
      formData.servingsPerContainer || '',
      marketplace
    ];
    
    // Create CSV content
    const csvContent = [
      headers.map(h => `"${h}"`).join(','),
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ].join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const filename = `amazon-${marketplace.toLowerCase()}-supplement-listing-${Date.now()}.csv`;
    saveAs(blob, filename);
    
    return { success: true, filename };
    
  } catch (error) {
    console.error('CSV export failed:', error);
    return { success: false, error: error.message };
  }
};

// Export to PDF
export const exportToPDF = (listingData, marketplace, complianceData) => {
  try {
    const { title, bulletPoints, description, formData } = listingData;
    const pdf = new jsPDF();
    
    let yPosition = 20;
    const pageWidth = pdf.internal.pageSize.width;
    const margin = 20;
    const maxWidth = pageWidth - (margin * 2);
    
    // Title
    pdf.setFontSize(18);
    pdf.setFont(undefined, 'bold');
    pdf.text('Amazon Supplement Listing', margin, yPosition);
    yPosition += 10;
    
    // Marketplace info
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(100);
    pdf.text(`Marketplace: Amazon ${marketplace}`, margin, yPosition);
    yPosition += 5;
    pdf.text(`Generated: ${new Date().toLocaleDateString()}`, margin, yPosition);
    yPosition += 15;
    
    // Compliance Score
    if (complianceData) {
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      const scoreColor = complianceData.overall.score >= 80 ? [34, 197, 94] : 
                        complianceData.overall.score >= 60 ? [251, 146, 60] : [239, 68, 68];
      pdf.setTextColor(...scoreColor);
      pdf.text(`Compliance Score: ${complianceData.overall.score}/100`, margin, yPosition);
      pdf.setTextColor(0);
      yPosition += 10;
    }
    
    // Product Title Section
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('Product Title', margin, yPosition);
    yPosition += 7;
    
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    const titleLines = pdf.splitTextToSize(title, maxWidth);
    pdf.text(titleLines, margin, yPosition);
    yPosition += (titleLines.length * 5) + 10;
    
    // Brand Information
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'bold');
    pdf.text('Brand Information', margin, yPosition);
    yPosition += 7;
    
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    pdf.text(`Brand: ${formData.brand}`, margin + 5, yPosition);
    yPosition += 5;
    pdf.text(`Category: ${formData.category || 'N/A'}`, margin + 5, yPosition);
    yPosition += 5;
    pdf.text(`Form: ${formData.supplementForm}`, margin + 5, yPosition);
    yPosition += 10;
    
    // Bullet Points Section
    if (yPosition > 240) {
      pdf.addPage();
      yPosition = 20;
    }
    
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'bold');
    pdf.text('Key Product Features', margin, yPosition);
    yPosition += 7;
    
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    bulletPoints.forEach((bullet, index) => {
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 20;
      }
      
      const bulletLines = pdf.splitTextToSize(`${index + 1}. ${bullet}`, maxWidth - 5);
      pdf.text(bulletLines, margin + 5, yPosition);
      yPosition += (bulletLines.length * 5) + 3;
    });
    
    yPosition += 5;
    
    // Description Section
    if (yPosition > 200) {
      pdf.addPage();
      yPosition = 20;
    }
    
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'bold');
    pdf.text('Product Description', margin, yPosition);
    yPosition += 7;
    
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    const descLines = pdf.splitTextToSize(description, maxWidth);
    descLines.forEach(line => {
      if (yPosition > 280) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(line, margin, yPosition);
      yPosition += 5;
    });
    
    // Compliance Summary
    if (complianceData) {
      pdf.addPage();
      yPosition = 20;
      
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.text('Compliance Summary', margin, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      pdf.text(`Overall Score: ${complianceData.overall.score}/100`, margin, yPosition);
      yPosition += 6;
      pdf.text(`Violations: ${complianceData.overall.violationCount}`, margin, yPosition);
      yPosition += 6;
      pdf.text(`Warnings: ${complianceData.overall.warningCount}`, margin, yPosition);
      yPosition += 6;
      pdf.text(`Ready for Export: ${complianceData.readyForExport ? 'Yes ✓' : 'No ✗'}`, margin, yPosition);
    }
    
    // Save PDF
    const filename = `supplement-listing-${marketplace.toLowerCase()}-${Date.now()}.pdf`;
    pdf.save(filename);
    
    return { success: true, filename };
    
  } catch (error) {
    console.error('PDF export failed:', error);
    return { success: false, error: error.message };
  }
};

// Export images as a zip (placeholder - would need additional library in production)
export const exportImages = async (images, listingData) => {
  try {
    // In a real implementation, you would use JSZip or similar
    // For MVP, we'll just download the first image
    if (images.length > 0) {
      const image = images[0];
      saveAs(image.file, `${listingData.formData.brand}-main-image.${image.file.type.split('/')[1]}`);
      return { success: true, count: 1 };
    }
    
    return { success: false, error: 'No images to export' };
    
  } catch (error) {
    console.error('Image export failed:', error);
    return { success: false, error: error.message };
  }
};